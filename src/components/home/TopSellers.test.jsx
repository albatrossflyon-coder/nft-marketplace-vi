// Proof for CARD 2090: TopSellers is rendered by Home but had no test.
// The cases below cover a normal API response, an empty response, and a
// malformed response. axios is stubbed so no network request is made.
import { vi } from "vitest";

vi.mock("axios", () => ({
  default: {
    get: vi.fn(),
  },
}));

import React from "react";
import axios from "axios";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import TopSellers from "./TopSellers";

const renderTopSellers = () =>
  render(
    <MemoryRouter>
      <TopSellers />
    </MemoryRouter>
  );

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

test("a normal response lists each seller with a link, image and price", async () => {
  axios.get.mockResolvedValueOnce({
    data: [
      { id: 1, authorId: "alice", authorName: "Alice", authorImage: "/alice.png", price: 1.25 },
      { id: 2, authorId: "bob", authorName: "Bob", authorImage: "/bob.png", price: 2 },
    ],
  });

  const { container } = renderTopSellers();

  expect(await screen.findByText("Alice")).toBeInTheDocument();
  expect(screen.getByText("Bob")).toBeInTheDocument();
  expect(screen.getByText("1.25 ETH")).toBeInTheDocument();
  expect(screen.getByText("2 ETH")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Alice" })).toHaveAttribute(
    "href",
    "/author?authorId=alice"
  );
  expect(container.querySelectorAll("ol.author_list > li")).toHaveLength(2);
  expect(container.querySelector('img[src="/alice.png"]')).toBeInTheDocument();
  expect(axios.get).toHaveBeenCalledWith(
    "https://us-central1-nft-cloud-functions.cloudfunctions.net/topSellers"
  );
});

test("an empty response clears the loading rows and renders no sellers", async () => {
  axios.get.mockResolvedValueOnce({ data: [] });

  const { container } = renderTopSellers();

  await waitFor(() => {
    expect(container.querySelectorAll("ol.author_list > li")).toHaveLength(0);
  });
  expect(screen.getByRole("heading", { name: "Top Sellers" })).toBeInTheDocument();
});

test("a malformed response does not crash the component", async () => {
  axios.get.mockResolvedValueOnce({ data: { error: "upstream returned an object" } });

  const { container } = renderTopSellers();

  await waitFor(() => {
    expect(container.querySelectorAll("ol.author_list > li")).toHaveLength(0);
  });
  expect(screen.getByRole("heading", { name: "Top Sellers" })).toBeInTheDocument();
});
