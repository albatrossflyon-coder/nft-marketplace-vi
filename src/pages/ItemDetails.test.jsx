import React from "react";
import { afterEach, beforeEach, vi } from "vitest";
import axios from "axios";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import ItemDetails from "./ItemDetails";

vi.mock("axios", () => ({
  default: {
    get: vi.fn(),
  },
}));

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

afterEach(() => {
  cleanup();
  vi.mocked(axios.get).mockReset();
});

test("normal: renders the item returned for the nftId in the URL", async () => {
  vi.mocked(axios.get).mockResolvedValueOnce({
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
  vi.mocked(axios.get).mockResolvedValueOnce({ data: {} });

  renderItemDetails("/item-details?nftId=nft-empty");

  await waitFor(() => {
    expect(document.querySelector(".skeleton-box")).toBeNull();
  });
  expect(document.querySelector("#wrapper")).not.toBeNull();
  expect(document.querySelector(".item_info h2")).toBeEmptyDOMElement();
});

test("broken: a rejected request clears the previously shown item", async () => {
  vi.mocked(axios.get)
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
