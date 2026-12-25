import { vi } from "vitest";

vi.mock("axios", () => ({
  default: {
    get: () => Promise.resolve({ data: { price: 0, creatorName: null, views: null } }),
  },
}));

import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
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
