// Proof for CARD 2091: src/pages/Author.jsx is loaded by no test, so this
// file exercises the two things the page decides: the request it makes for
// the author, and the follow counter it shows.
import { vi } from "vitest";

vi.mock("axios", () => ({
  default: { get: vi.fn() },
}));

import React from "react";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";
import Author from "./Author";

const AUTHOR_URL =
  "https://us-central1-nft-cloud-functions.cloudfunctions.net/authors?author=";

const renderAuthor = (path = "/author?authorId=42") =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Author />
    </MemoryRouter>
  );

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

test("normal: it asks for the author in the query and draws the answer", async () => {
  axios.get.mockResolvedValue({
    data: {
      authorId: 42,
      authorName: "Ada",
      tag: "@ada",
      address: "0xabc",
      authorImage: "ada.png",
      followers: 10,
      nftCollection: [],
    },
  });

  renderAuthor();

  expect(await screen.findByText("Ada")).toBeInTheDocument();
  expect(axios.get).toHaveBeenCalledTimes(1);
  expect(axios.get).toHaveBeenCalledWith(AUTHOR_URL + "42");
  expect(screen.getByText("@ada")).toBeInTheDocument();
  expect(screen.getByText("0xabc")).toBeInTheDocument();
  expect(screen.getByText("10 followers")).toBeInTheDocument();
});

test("broken: a failed request stops the skeletons and still draws the page", async () => {
  axios.get.mockRejectedValue(new Error("network down"));

  renderAuthor();

  expect(await screen.findByRole("button", { name: "Follow" })).toBeInTheDocument();
  expect(document.querySelector(".skeleton-box")).toBeNull();
});

test("empty: no followers in the answer still counts one after Follow", async () => {
  axios.get.mockResolvedValue({ data: {} });

  renderAuthor();

  fireEvent.click(await screen.findByRole("button", { name: "Follow" }));

  expect(screen.getByText("1 followers")).toBeInTheDocument();
});

test("normal: Follow switches the label and adds one, Unfollow takes it back", async () => {
  axios.get.mockResolvedValue({ data: { followers: 10 } });

  renderAuthor();

  fireEvent.click(await screen.findByRole("button", { name: "Follow" }));
  expect(screen.getByText("11 followers")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Unfollow" }));
  expect(screen.getByText("10 followers")).toBeInTheDocument();
});

test("broken: a text follower count is not glued onto the number", async () => {
  axios.get.mockResolvedValue({ data: { followers: "10" } });

  renderAuthor();

  fireEvent.click(await screen.findByRole("button", { name: "Follow" }));

  expect(screen.getByText("11 followers")).toBeInTheDocument();
});
