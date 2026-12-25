// Proof for CARD 2089: NewItems is used by the home page but no test
// loaded it. These cases stand in for the API and the carousel, so no
// network, key or live service is touched.
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";
import NewItems from "./NewItems";
import CountdownTimer from "./CountdownTimer";
import SkeletonCard from "./SkeletonCard";

vi.mock("axios", () => ({ default: { get: vi.fn() } }));
vi.mock("react-alice-carousel", async () => {
  const React = await import("react");
  return {
    __esModule: true,
    default: ({ items }) =>
      React.createElement("div", { "data-testid": "carousel" }, items),
  };
});

const API_URL = "https://new-items.example.test/api";

const makeItem = (overrides = {}) => ({
  id: "nft-1",
  authorId: "author-1",
  authorName: "Alice",
  authorImage: "/alice.png",
  expiryDate: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  nftId: "nft-1",
  nftImage: "/nft-1.png",
  title: "Sunset #1",
  price: 1.5,
  likes: 7,
  ...overrides,
});

const renderNewItems = () =>
  render(
    <MemoryRouter>
      <NewItems />
    </MemoryRouter>
  );

beforeEach(() => {
  axios.get.mockReset();
  vi.stubEnv("VITE_NEW_ITEMS_API_URL", API_URL);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

test("normal: an item from the API renders its links, price, likes and countdown", async () => {
  axios.get.mockResolvedValue({ data: [makeItem()] });
  renderNewItems();

  expect(await screen.findByText("Sunset #1")).toBeInTheDocument();
  expect(axios.get).toHaveBeenCalledWith(API_URL);
  expect(screen.getByText("1.5 ETH")).toBeInTheDocument();
  expect(screen.getByText("7")).toBeInTheDocument();
  expect(screen.getByTitle("Creator: Alice")).toHaveAttribute(
    "href",
    "/author?authorId=author-1"
  );
  expect(screen.getByRole("link", { name: "Sunset #1" })).toHaveAttribute(
    "href",
    "/item-details?nftId=nft-1"
  );
  expect(document.querySelector(".de_countdown").textContent).toMatch(
    /^\d{2}h \d{2}m \d{2}s$/
  );
});

test("empty: an empty API list leaves no cards but keeps the section", async () => {
  axios.get.mockResolvedValue({ data: [] });
  renderNewItems();

  await waitFor(() =>
    expect(document.querySelectorAll(".nft__item")).toHaveLength(0)
  );
  expect(screen.getByText("New Items")).toBeInTheDocument();
  expect(screen.getByTestId("carousel")).toBeInTheDocument();
});

test("broken: a rejected API request leaves no cards and does not crash", async () => {
  axios.get.mockRejectedValue(new Error("network down"));
  renderNewItems();

  await waitFor(() =>
    expect(document.querySelectorAll(".nft__item")).toHaveLength(0)
  );
  expect(screen.getByText("New Items")).toBeInTheDocument();
});

test("empty countdown: a past expiry date renders no countdown", async () => {
  axios.get.mockResolvedValue({
    data: [makeItem({ expiryDate: new Date(Date.now() - 1000).toISOString() })],
  });
  renderNewItems();

  expect(await screen.findByText("Sunset #1")).toBeInTheDocument();
  expect(document.querySelector(".de_countdown")).toBeNull();
});

test("broken countdown: an unreadable expiry date renders no NaN countdown", async () => {
  axios.get.mockResolvedValue({
    data: [makeItem({ expiryDate: "not-a-date" })],
  });
  renderNewItems();

  expect(await screen.findByText("Sunset #1")).toBeInTheDocument();
  expect(document.querySelector(".de_countdown")).toBeNull();
});

test("medium fix: CountdownTimer is a standalone component that formats time left", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));

  render(<CountdownTimer expiryDate="2026-01-01T01:02:03Z" />);

  expect(document.querySelector(".de_countdown").textContent).toBe("01h 02m 03s");
});

test("medium fix: SkeletonCard is a standalone component that renders a placeholder card", () => {
  const { container } = render(<SkeletonCard />);

  expect(container.querySelector(".nft__item")).toBeInTheDocument();
  expect(container.querySelectorAll(".nft__item > div")).toHaveLength(4);
});
