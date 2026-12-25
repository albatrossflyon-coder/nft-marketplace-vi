// Proof for CARD 2086: Home renders BrowseByCategory, but no test loaded it.
// These cases pin what the component decides: the six category links, their
// explore target and their labels, so a broken tile is caught before the page.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import BrowseByCategory from "./BrowseByCategory";

const CATEGORIES = [
  "Art",
  "Music",
  "Domain Names",
  "Virtual Worlds",
  "Trading Cards",
  "Collectibles",
];

const renderInRouter = (entries = ["/"]) =>
  render(
    <MemoryRouter initialEntries={entries}>
      <BrowseByCategory />
    </MemoryRouter>
  );

afterEach(() => {
  cleanup();
});

describe("BrowseByCategory", () => {
  test("renders the six category links in order, each pointing at explore", () => {
    renderInRouter();

    expect(
      screen.getByRole("heading", { name: "Browse by category" })
    ).toBeInTheDocument();

    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(CATEGORIES.length);
    expect(links.map((link) => link.textContent)).toEqual(CATEGORIES);
    for (const link of links) {
      expect(link).toHaveAttribute("href", "/explore");
    }
  });

  test("keeps the six tiles when the current route matches nothing", () => {
    renderInRouter(["/not-a-real-route"]);

    const links = screen.getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual(CATEGORIES);
    for (const link of links) {
      expect(link.querySelector("span").textContent.trim()).not.toBe("");
      expect(link.querySelector("i")).not.toBeNull();
      expect(link).toHaveAttribute("href", "/explore");
    }
  });

  test("rejects a broken input: no router context", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      expect(() => renderToStaticMarkup(<BrowseByCategory />)).toThrow();
    } finally {
      errorSpy.mockRestore();
    }
  });
});
