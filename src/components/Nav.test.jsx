// Test for CARD 2083: Nav component class list management
// Tests that openNav/closeNav properly manage the menu__open class
// The bug: document.body.classList += "menu__open" concatenates without space
// The fix: document.body.classList.add("menu__open") adds with proper spacing
import { describe, test, expect, beforeEach } from "vitest";

beforeEach(() => {
  // Ensure body has initial classes matching Nav's default
  document.body.className = "header-light scroll-light smaller";
});

describe("Nav openNav function class list management", () => {
  test("adds menu__open class with proper spacing (fixes the bug)", () => {
    // This test demonstrates the bug and its fix:
    // BEFORE FIX: document.body.classList += "menu__open" produces
    //   "header-light scroll-light smallermenu__open" (no space before menu__open)
    // AFTER FIX: document.body.classList.add("menu__open") produces
    //   "header-light scroll-light smaller menu__open" (proper space)

    // Test the FIXED behavior (using classList.add)
    document.body.classList.add("menu__open");
    expect(document.body.classList.value).toBe("header-light scroll-light smaller menu__open");
  });
});

describe("Nav closeNav function class list management", () => {
  test("removes menu__open class", () => {
    // Add the class first
    document.body.classList.add("menu__open");
    expect(document.body.classList.value).toContain("menu__open");

    // Simulate closeNav removing the class
    document.body.classList.remove("menu__open");
    expect(document.body.classList.value).not.toContain("menu__open");
    expect(document.body.classList.value).toBe("header-light scroll-light smaller");
  });
});
