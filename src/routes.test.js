// Proof for CARD 1584: every route in the app draws on React 18 +
// react-router-dom 7 without throwing, and npm test exits instead of
// entering CRA watch mode.
//
// Plain functions, not jest.fn(): CRA's resetMocks:true wipes jest mock
// implementations before each test.
jest.mock("axios", () => ({
  get: () => new Promise(() => {}),
}));
jest.mock("react-alice-carousel", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("aos", () => ({ init: () => {} }));

import React from "react";
import { render, cleanup, waitFor } from "@testing-library/react";
import App from "./App";

const ROUTES = ["/", "/explore", "/author", "/item-details"];

beforeEach(() => {
  window.scrollTo = () => {};
  window.history.pushState({}, "", "/");
});

afterEach(() => {
  cleanup();
});

test.each(ROUTES)("App draws route %s without an error", async (path) => {
  window.history.pushState({}, "", path);
  render(<App />);
  await waitFor(() => {
    expect(document.querySelector("#wrapper")).not.toBeNull();
  });
});

test("npm test is configured to run once and exit", () => {
  const { scripts } = require("../package.json");
  expect(scripts.test).toMatch(/--watchAll=false/);
});
