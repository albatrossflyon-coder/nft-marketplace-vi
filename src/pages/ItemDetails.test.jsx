import { vi } from "vitest";

vi.mock("axios", () => ({
  default: {
    get: () => Promise.resolve({ data: { price: 0, creatorName: null, views: null } }),
  },
}));

import React from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, createMemoryRouter, RouterProvider } from "react-router-dom";
import axios from "axios";
import ItemDetails from "./ItemDetails";

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={["?nftId=1"]}>
      <ItemDetails />
    </MemoryRouter>
  );

describe("ItemDetails null handling", () => {
  beforeEach(() => {
    window.scrollTo = () => {};
  });

  test("renders stand-in values when price, creatorName and views are null", async () => {
    axios.get = vi.fn().mockResolvedValueOnce({
      data: { price: null, creatorName: null, views: null },
    });

    const { container } = renderPage();

    await waitFor(() =>
      expect(container.querySelector(".nft-item-price span")).not.toBeNull()
    );

    expect(screen.getByText("Price not set")).toBeInTheDocument();
    expect(screen.getByText("Unknown")).toBeInTheDocument();
    expect(container.querySelector(".item_info_views").textContent).toBe("0");
  });

  test("price of 0 still shows as 0", async () => {
    axios.get = vi.fn().mockResolvedValueOnce({
      data: { price: 0, creatorName: null, views: null },
    });

    const { container } = renderPage();

    await waitFor(() =>
      expect(container.querySelector(".nft-item-price span")).not.toBeNull()
    );

    expect(container.querySelector(".nft-item-price span").textContent).toBe("0");
  });
});

describe("ItemDetails page coverage", () => {
  const renderItemDetails = (url) => {
    const router = createMemoryRouter(
      [{ path: "/item-details", element: <ItemDetails /> }],
      { initialEntries: [url] }
    );
    render(<RouterProvider router={router} />);
    return router;
  };

  beforeEach(() => {
    window.scrollTo = vi.fn();
  });

  test("normal: renders the item returned for the nftId in the URL", async () => {
    axios.get = vi.fn().mockResolvedValueOnce({
      data: {
        nftImage: "https://example.test/neon-ape.png",
        title: "Neon Ape",
        views: 7,
        likes: 3,
        description: "A bright ape.",
        ownerId: "owner-1",
        ownerImage: "https://example.test/owner.png",
        ownerName: "Owner One",
        creatorId: "creator-1",
        creatorImage: "https://example.test/creator.png",
        creatorName: "Creator One",
        price: "1.25",
      },
    });

    renderItemDetails("/item-details?nftId=nft-42");

    expect(
      await screen.findByRole("heading", { name: "Neon Ape" })
    ).toBeInTheDocument();
    expect(axios.get).toHaveBeenCalledTimes(1);
    expect(axios.get).toHaveBeenCalledWith(
      "https://us-central1-nft-cloud-functions.cloudfunctions.net/itemDetails?nftId=nft-42"
    );
    expect(document.querySelector("img.nft-image")).toHaveAttribute(
      "src",
      "https://example.test/neon-ape.png"
    );
    expect(screen.getByText("A bright ape.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Owner One" })).toHaveAttribute(
      "href",
      "/author?authorId=owner-1"
    );
    expect(screen.getByRole("link", { name: "Creator One" })).toHaveAttribute(
      "href",
      "/author?authorId=creator-1"
    );
    expect(screen.getByText("1.25")).toBeInTheDocument();
  });

  test("empty: an empty item response settles without crashing", async () => {
    axios.get = vi.fn().mockResolvedValueOnce({ data: {} });

    renderItemDetails("/item-details?nftId=nft-empty");

    await waitFor(() => {
      expect(document.querySelector(".skeleton-box")).toBeNull();
    });
    expect(document.querySelector("#wrapper")).not.toBeNull();
    expect(document.querySelector(".item_info h2")).toBeEmptyDOMElement();
  });

  test("broken: a rejected request clears the previously shown item", async () => {
    axios.get = vi
      .fn()
      .mockResolvedValueOnce({ data: { title: "First item" } })
      .mockRejectedValueOnce(new Error("request failed"));

    const router = renderItemDetails("/item-details?nftId=first");
    expect(
      await screen.findByRole("heading", { name: "First item" })
    ).toBeInTheDocument();

    await act(async () => {
      await router.navigate("/item-details?nftId=second");
    });

    await waitFor(() => {
      expect(axios.get).toHaveBeenCalledTimes(2);
      expect(
        screen.queryByRole("heading", { name: "First item" })
      ).not.toBeInTheDocument();
    });
  });
});
