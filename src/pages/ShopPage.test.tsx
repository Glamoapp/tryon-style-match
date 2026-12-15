import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import ShopPage from "./ShopPage";

vi.mock("@/components/SEO", () => ({ SEO: () => null }));
vi.mock("@/components/Navbar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));

const Destination = () => <output data-testid="destination">{useLocation().pathname}</output>;

afterEach(cleanup);

describe("Home page booking navigation", () => {
  for (const label of ["Book a stylist", "Book now"]) {
    it(`${label} opens the stylist list directly`, () => {
      vi.spyOn(window, "scrollTo").mockImplementation(() => {});
      render(
        <MemoryRouter initialEntries={["/"]}>
          <Routes>
            <Route path="/" element={<ShopPage />} />
            <Route path="*" element={<Destination />} />
          </Routes>
        </MemoryRouter>,
      );
      fireEvent.click(screen.getByRole("link", { name: label }));
      expect(screen.getByTestId("destination").textContent).toBe("/stylists");
      vi.restoreAllMocks();
    });
  }
});