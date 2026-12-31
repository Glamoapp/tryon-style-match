import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import NearbyStorePicker from "./NearbyStorePicker";
const mocks = vi.hoisted(() => ({ session: vi.fn(), invoke: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  auth: { getSession: mocks.session, onAuthStateChange: () => ({ data: { subscription: { unsubscribe: vi.fn() } } }) },
  functions: { invoke: mocks.invoke },
} }));
const store = { id: "target-1", name: "Target", address: "Example branch address", mapsUrl: "" };
function setup(initial = [] as typeof store[]) {
  const onSelect = vi.fn(), onSkip = vi.fn(), onContinue = vi.fn();
  function Harness() {
    const [selected, setSelected] = useState(initial);
    return <NearbyStorePicker selected={selected} onSelect={(next) => { setSelected(next); onSelect(next); }} onSkip={onSkip} onContinue={onContinue} />;
  }
  render(<MemoryRouter><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><Harness /></QueryClientProvider></MemoryRouter>);
  return { onSelect, onSkip, onContinue };
}
describe("store selection", () => {
  beforeEach(() => { vi.clearAllMocks(); mocks.session.mockResolvedValue({ data: { session: null } }); mocks.invoke.mockResolvedValue({ data: { stores: [store], nextPageToken: null }, error: null }); });
  it("lets visitors browse but requires sign-in before billable search", async () => {
    setup();
    expect(await screen.findByRole("link", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Find nearby stores" })).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Store name (optional)"), { target: { value: "LV" } });
    expect(screen.getByRole("button", { name: "Louis Vuitton" })).toBeInTheDocument();
    expect(mocks.invoke).not.toHaveBeenCalled();
  });
  it("requires a location and selects only a returned branch", async () => {
    mocks.session.mockResolvedValue({ data: { session: { user: { id: "test-shopper" } } } });
    const { onSelect } = setup();
    await waitFor(() => expect(screen.getByRole("button", { name: "Find nearby stores" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Find nearby stores" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a city");
    expect(mocks.invoke).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("City, ZIP, mall, or plaza"), { target: { value: "Aventura Mall" } });
    fireEvent.change(screen.getByLabelText("Store name (optional)"), { target: { value: "Target" } });
    fireEvent.click(screen.getByRole("button", { name: "Find nearby stores" }));
    fireEvent.click(await screen.findByRole("button", { name: "Target Example branch address" }));
    expect(onSelect).toHaveBeenCalledWith([store]);
    expect(mocks.invoke).toHaveBeenCalledWith("search-nearby-stores", { body: { location: "Aventura Mall", query: "Target", pageToken: undefined } });
  });
  it("lets shoppers skip without a store and continue with a selected store", async () => {
    const { onSkip, onContinue } = setup([store]);
    await screen.findByRole("link", { name: "Sign in" });
    fireEvent.click(screen.getByRole("button", { name: "Skip store selection" }));
    expect(onSkip).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Continue with selected stores" }));
    expect(onContinue).toHaveBeenCalledOnce();
  });
  it("allows five stores, blocks a sixth, and lets shoppers replace a selection", async () => {
    const { onContinue } = setup();
    await screen.findByRole("link", { name: "Sign in" });
    expect(screen.getByRole("button", { name: "Continue with selected stores" })).toBeDisabled();
    for (const name of ["Target", "Walmart", "Macy’s", "Burlington", "PINK"]) fireEvent.click(screen.getByRole("button", { name }));
    expect(screen.getByText("Selected stores: 5 of 5")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Nike" }));
    expect(screen.getByRole("alert")).toHaveTextContent("up to 5 stores");
    expect(screen.getByRole("button", { name: "Nike" })).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(screen.getByRole("button", { name: "Remove Target" }));
    fireEvent.click(screen.getByRole("button", { name: "Nike" }));
    expect(screen.getByRole("button", { name: "Nike" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Continue with selected stores" }));
    expect(onContinue).toHaveBeenCalledOnce();
    expect(mocks.invoke).not.toHaveBeenCalled();
  });
  it("requests device location for visitors without making a Google search", async () => {
    const getCurrentPosition = vi.fn((success) => success({ coords: { latitude: 25.76, longitude: -80.19 } }));
    vi.stubGlobal("navigator", { ...navigator, geolocation: { getCurrentPosition } });
    setup();
    await screen.findByRole("link", { name: "Sign in" });
    fireEvent.click(screen.getByRole("button", { name: "Use my location" }));
    expect(getCurrentPosition).toHaveBeenCalledOnce();
    expect(screen.getByText("Using your current location")).toBeInTheDocument();
    expect(mocks.invoke).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
  it("explains denied device permission and keeps typed location available", async () => {
    vi.stubGlobal("navigator", { ...navigator, geolocation: { getCurrentPosition: vi.fn((_success, failure) => failure({ code: 1 })) } });
    setup();
    await screen.findByRole("link", { name: "Sign in" });
    fireEvent.click(screen.getByRole("button", { name: "Use my location" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Location permission was denied");
    expect(screen.getByLabelText("City, ZIP, mall, or plaza")).toBeEnabled();
    vi.unstubAllGlobals();
  });
});
