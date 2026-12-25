// Proof for CARD 2032: a non-list response must not blank the explore page.
import { vi } from "vitest";

vi.mock("axios", () => ({
  default: {
    get: vi.fn(),
  },
}));

import React from "react";
import axios from "axios";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ExploreItems from "./ExploreItems";

const renderExploreItems = () =>
  render(
    <MemoryRouter>
      <ExploreItems />
    </MemoryRouter>
  );

beforeEach(() => {
  axios.get.mockReset();
});

afterEach(() => {
  cleanup();
});

test.each([
  ["null", null],
  ["an object", { message: "no items" }],
])("keeps the filter on the page when the server answers with %s", async (_label, data) => {
  axios.get.mockResolvedValue({ data });

  renderExploreItems();

  await waitFor(() => {
    expect(document.querySelectorAll(".d-item")).toHaveLength(0);
  });
  expect(screen.getByRole("combobox")).toBeInTheDocument();
});

test("shows both items when the server answers with a list", async () => {
  axios.get.mockResolvedValue({
    data: [
      { id: 1, title: "First", nftId: "nft-1", authorId: "author-1", authorName: "One", price: 1, likes: 2 },
      { id: 2, title: "Second", nftId: "nft-2", authorId: "author-2", authorName: "Two", price: 2, likes: 3 },
    ],
  });

  renderExploreItems();

  await waitFor(() => {
    expect(document.querySelectorAll(".d-item")).toHaveLength(2);
  });
  expect(screen.getByRole("combobox")).toBeInTheDocument();
});

test("a rejected explore request shows an error and Try again loads the items", async () => {
  const item = {
    id: "nft-1",
    title: "Retry NFT",
    authorId: "author-1",
    authorName: "Artist",
    authorImage: "author.png",
    nftId: "nft-1",
    nftImage: "nft.png",
    price: 1,
    likes: 2,
  };
  axios.get
    .mockRejectedValueOnce(new Error("network down"))
    .mockResolvedValueOnce({ data: [item] });

  renderExploreItems();

  expect(await screen.findByText(/could not load items/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /try again/i }));

  expect(await screen.findByText("Retry NFT")).toBeInTheDocument();
});
