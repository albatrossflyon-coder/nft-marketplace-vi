// Proof for CARD 2098: ExploreItems must show an error message when the
// server fails (network error, 500). The old .catch only stopped the
// spinner, leaving a blank area with no explanation.
import { vi, describe, it, beforeEach, afterEach, expect } from "vitest";

vi.mock("axios", () => ({
  default: { get: vi.fn() },
}));

import React from "react";
import { render, waitFor, cleanup, fireEvent } from "@testing-library/react";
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

describe("ExploreItems error handling (card 2098)", () => {
  beforeEach(() => {
    axios.get.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  it("shows an error message when the request fails with a network error", async () => {
    axios.get.mockRejectedValueOnce(new Error("Network error"));
    const { getByText } = renderItems();
    await waitFor(() =>
      expect(getByText(/could not load|error|something went wrong/i)).not.toBeNull()
    );
  });

  it("shows an error message when the request returns a 500", async () => {
    axios.get.mockRejectedValueOnce({ response: { status: 500, statusText: "Server Error" } });
    const { getByText } = renderItems();
    await waitFor(() =>
      expect(getByText(/could not load|error|something went wrong/i)).not.toBeNull()
    );
  });

  it("still draws real items when the request succeeds", async () => {
    axios.get.mockResolvedValueOnce({
      data: [{ id: 1, title: "Real Item", price: "1", likes: 0 }],
    });
    const { getByText } = renderItems();
    await waitFor(() => expect(getByText("Real Item")).not.toBeNull());
  });

  it("does not leave the old filter's items up when the next filter fails", async () => {
    axios.get.mockResolvedValueOnce({
      data: [{ id: 1, title: "Real Item", price: "1", likes: 0 }],
    });
    const { getByText, queryByText, getByRole } = renderItems();
    await waitFor(() => expect(getByText("Real Item")).not.toBeNull());
    axios.get.mockRejectedValueOnce(new Error("Network error"));
    fireEvent.change(getByRole("combobox"), { target: { value: "price_low_to_high" } });
    await waitFor(() => expect(getByText(/could not load/i)).not.toBeNull());
    expect(queryByText("Real Item")).toBeNull();
  });
});
