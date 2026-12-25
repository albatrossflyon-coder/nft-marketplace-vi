// Guards src/components/home/HotCollections.jsx: the loading skeleton, the
// collection list it gets from the API, and the error path when the API fails.
import { vi } from "vitest";

vi.mock("axios", () => ({
  default: { get: vi.fn() },
}));

vi.mock("react-alice-carousel", () => ({
  __esModule: true,
  default: ({ items }) => items,
}));

import React from "react";
import { render, cleanup, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";
import HotCollections from "./HotCollections";

const API_URL =
  "https://us-central1-nft-cloud-functions.cloudfunctions.net/hotCollections";

const draw = () =>
  render(
    <MemoryRouter>
      <HotCollections />
    </MemoryRouter>
  );

const deferred = () => {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

test("normal input: shows four skeletons, then the collection links and text", async () => {
  const request = deferred();
  axios.get.mockReturnValueOnce(request.promise);

  const { container, findByText } = draw();

  expect(axios.get).toHaveBeenCalledWith(API_URL);
  expect(container.querySelectorAll(".item")).toHaveLength(4);

  request.resolve({
    data: [
      {
        id: 7,
        nftId: "nft-7",
        authorId: "author-7",
        nftImage: "nft-7.png",
        authorImage: "author-7.png",
        title: "Collection Seven",
        code: 7,
      },
    ],
  });

  expect(await findByText("Collection Seven")).toBeInTheDocument();
  expect(container.querySelectorAll(".item")).toHaveLength(1);
  expect(container.querySelector('a[href="/item-details?nftId=nft-7"]')).not.toBeNull();
  expect(container.querySelector('a[href="/author?authorId=author-7"]')).not.toBeNull();
  expect(container.querySelector('a[href="/explore"]')).not.toBeNull();
  expect(container.textContent).toContain("ERC-7");
});

test("empty input: clears the skeletons and renders no collection items", async () => {
  axios.get.mockResolvedValueOnce({ data: [] });

  const { container } = draw();

  await waitFor(() => {
    expect(container.querySelectorAll(".item")).toHaveLength(0);
  });
  expect(container.textContent).toContain("Hot Collections");
});

test("broken input: a rejected request stops loading without throwing", async () => {
  axios.get.mockRejectedValueOnce(new Error("network down"));

  const { container } = draw();

  await waitFor(() => {
    expect(container.querySelectorAll(".item")).toHaveLength(0);
  });
  expect(container.textContent).toContain("Hot Collections");
});

test("broken input: a non-list API payload does not crash the page", async () => {
  axios.get.mockResolvedValueOnce({ data: null });

  const { container } = draw();

  await waitFor(() => {
    expect(container.querySelectorAll(".item")).toHaveLength(0);
  });
  expect(container.textContent).toContain("Hot Collections");
});
