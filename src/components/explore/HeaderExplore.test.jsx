// Proof for CARD 2085: HeaderExplore was in the app but no test loaded it.
import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import HeaderExplore from "./HeaderExplore";

afterEach(cleanup);

const menuOptions = (container, id) =>
  [...container.querySelectorAll(`#${id} > ul > li`)].map((item) =>
    item.textContent.trim()
  );

describe("HeaderExplore", () => {
  test("normal: draws the search form and the three filter menus", () => {
    const { container } = render(<HeaderExplore />);

    const form = container.querySelector("#form_quick_search");
    expect(form).not.toBeNull();
    expect(form).toHaveAttribute("action", "blank.php");
    expect(form).toHaveAttribute("method", "post");
    expect(form).toHaveAttribute("name", "form_quick_search");

    const input = screen.getByPlaceholderText("search item here...");
    expect(input).toHaveAttribute("id", "name_1");
    expect(input).toHaveAttribute("name", "name_1");
    expect(input).toHaveAttribute("type", "text");

    expect(container.querySelector("#btn-submit i")).toHaveClass(
      "fa",
      "fa-search",
      "bg-color-secondary"
    );

    expect(menuOptions(container, "item_category")).toEqual([
      "All categories",
      "Art",
      "Music",
      "Domain Names",
      "Virtual World",
      "Trading Cards",
      "Collectibles",
      "Sports",
      "Utility",
    ]);
    expect(menuOptions(container, "buy_category")).toEqual([
      "Buy Now",
      "On Auction",
      "Has Offers",
    ]);
    expect(menuOptions(container, "items_type")).toEqual([
      "All Items",
      "Single Items",
      "Bundles",
    ]);
  });

  test("empty: the query starts empty and no menu option is blank", () => {
    const { container } = render(<HeaderExplore />);

    expect(screen.getByPlaceholderText("search item here...")).toHaveValue("");

    for (const id of ["item_category", "buy_category", "items_type"]) {
      const options = menuOptions(container, id);
      expect(options.length).toBeGreaterThan(0);
      expect(options).not.toContain("");
    }
  });

  test("broken input: hostile text stays text and the field has a name", () => {
    render(<HeaderExplore />);

    const input = screen.getByPlaceholderText("search item here...");
    fireEvent.change(input, {
      target: { value: '<img src=x onerror="alert(1)">' },
    });

    expect(input).toHaveValue('<img src=x onerror="alert(1)">');
    expect(document.querySelector("img")).toBeNull();
    expect(input).toHaveAccessibleName("Search items");
  });
});
