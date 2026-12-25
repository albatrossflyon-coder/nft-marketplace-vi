import React from "react";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test, vi } from "vitest";
import Landing from "./Landing";

// Stand-ins for the two image modules Landing imports. The values are mutable
// so the file-scope mocks can cover the normal, empty and broken-input cases.
const images = vi.hoisted(() => ({
  nft: "nft-stand-in.png",
  background: "bg-shape-stand-in.jpg",
}));

vi.mock("../../images/nft.png", () => ({
  get default() {
    return images.nft;
  },
}));
vi.mock("../../images/bg-shape-1.jpg", () => ({
  get default() {
    return images.background;
  },
}));

const renderLanding = () =>
  render(
    <MemoryRouter>
      <Landing />
    </MemoryRouter>
  );

afterEach(() => {
  images.nft = "nft-stand-in.png";
  images.background = "bg-shape-stand-in.jpg";
});

test("Landing renders its hero content with normal image stand-ins", () => {
  const { container } = renderLanding();
  const section = container.querySelector("section#section-hero");
  const image = container.querySelector("img");
  const link = container.querySelector("a[href='/explore']");

  expect(section).not.toBeNull();
  expect(section.getAttribute("aria-label")).toBe("section");
  expect(section.getAttribute("data-bgimage")).toBe(
    "url(images/bg-shape-1.jpg) bottom"
  );
  expect(container.querySelector("h1").textContent).toBe(
    "Create, sell or collect digital items."
  );
  expect(link).not.toBeNull();
  expect(link.textContent).toBe("Explore");
  expect(image.getAttribute("src")).toBe("nft-stand-in.png");
  expect(image.getAttribute("alt")).toBe("");
});

test("Landing keeps its core structure with empty image stand-ins", () => {
  images.nft = "";
  images.background = "";

  const { container } = renderLanding();
  const section = container.querySelector("section#section-hero");
  const image = container.querySelector("img");

  expect(section).not.toBeNull();
  expect(section.getAttribute("aria-label")).toBe("section");
  expect(section.getAttribute("data-bgimage")).toBe(
    "url(images/bg-shape-1.jpg) bottom"
  );
  expect(image.getAttribute("src")).toBe("");
  expect(container.querySelector("a[href='/explore']")).not.toBeNull();
});

test("Landing keeps its core structure with broken image stand-ins", () => {
  images.nft = undefined;
  images.background = undefined;

  const { container } = renderLanding();
  const section = container.querySelector("section#section-hero");
  const image = container.querySelector("img");

  expect(section).not.toBeNull();
  expect(section.getAttribute("aria-label")).toBe("section");
  expect(image.hasAttribute("src")).toBe(false);
  expect(container.querySelector("h1")).not.toBeNull();
  expect(container.querySelector("a[href='/explore']")).not.toBeNull();
});
