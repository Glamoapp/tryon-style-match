import { afterEach, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import AdminOnly from "./AdminOnly";

const access = vi.hoisted(() => ({ isAdmin: false, loading: false }));
vi.mock("@/hooks/useAdminAccess", () => ({ useAdminAccess: () => access }));
vi.mock("@/components/Navbar", () => ({ default: () => null }));
afterEach(cleanup);

describe("About page gate", () => {
  for (const state of ["loading", "denied", "admin"]) {
    it(`renders private content only after admin verification (${state})`, () => {
      access.loading = state === "loading";
      access.isAdmin = state === "admin";
      render(<HelmetProvider><MemoryRouter><AdminOnly><h1>Private About content</h1></AdminOnly></MemoryRouter></HelmetProvider>);
      if (state === "admin") expect(screen.getByRole("heading", { name: "Private About content" })).toBeInTheDocument();
      else {
        expect(screen.queryByRole("heading", { name: "Private About content" })).not.toBeInTheDocument();
        if (state === "denied") expect(screen.getByRole("heading", { name: "Admin Only" })).toBeInTheDocument();
        else expect(screen.getByRole("status")).toHaveTextContent("Verifying access...");
      }
    });
  }
});