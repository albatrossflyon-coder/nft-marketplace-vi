// Proof for CARD 2032: ExploreItems must not render a blank grid when the
// server answers with something that is not a list (an object, a string,
// null). The old code called .map / .slice on it and threw, leaving the
// page empty with no message.
import { vi, describe, it, beforeEach, afterEach, expect } from "vitest";

vi.mock("axios", () => ({
  default: { get: vi.fn() },
}));

import React from "react";
import { render, waitFor, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";
import ExploreItems from "./components/explore/ExploreItems";

function renderItems() {
  return render(
    <MemoryRouter>
      <ExploreItems />
    </MemoryRouter>
  );
}

describe("ExploreItems non-list payloads (card 2032)", () => {
  beforeEach(() => {
    axios.get.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  it("shows a message when the server sends an object instead of a list", async () => {
    axios.get.mockResolvedValueOnce({ data: { error: "not a list" } });
    const { getByText } = renderItems();
    await waitFor(() =>
      expect(getByText(/no items|error|server/i)).not.toBeNull()
    );
  });

  it("shows a message when the server sends a string instead of a list", async () => {
    axios.get.mockResolvedValueOnce({ data: "unexpected payload" });
    const { getByText } = renderItems();
    await waitFor(() =>
      expect(getByText(/no items|error|server/i)).not.toBeNull()
    );
  });

  it("shows a message when the server sends null instead of a list", async () => {
    axios.get.mockResolvedValueOnce({ data: null });
    const { getByText } = renderItems();
    await waitFor(() =>
      expect(getByText(/no items|error|server/i)).not.toBeNull()
    );
  });

  it("still draws real items when the server sends a proper list", async () => {
    axios.get.mockResolvedValueOnce({
      data: [{ id: 1, title: "Real Item", price: "1", likes: 0 }],
    });
    const { getByText } = renderItems();
    await waitFor(() => expect(getByText("Real Item")).not.toBeNull());
  });
});
