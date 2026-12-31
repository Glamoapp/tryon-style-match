import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import NearbyStorePicker from "./NearbyStorePicker";
const mocks = vi.hoisted(() => ({ session: vi.fn(), invoke: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  auth: { getSession: mocks.session, onAuthStateChange: () => ({ data: { subscription: { unsubscribe: vi.fn() } } }) },
  functions: { invoke: mocks.invoke },
} }));
const store = { id: "target-1", name: "Target", address: "Example branch address", mapsUrl: "" };
function setup(selected = null as typeof store | null) {
  const onSelect = vi.fn(), onSkip = vi.fn(), onContinue = vi.fn();
  render(<MemoryRouter><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><NearbyStorePicker selected={selected} onSelect={onSelect} onSkip={onSkip} onContinue={onContinue} /></QueryClientProvider></MemoryRouter>);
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
    expect(onSelect).toHaveBeenCalledWith(store);
    expect(mocks.invoke).toHaveBeenCalledWith("search-nearby-stores", { body: { location: "Aventura Mall", query: "Target", pageToken: undefined } });
  });
  it("lets shoppers skip without a store and continue with a selected store", async () => {
    const { onSkip, onContinue } = setup(store);
    await screen.findByRole("link", { name: "Sign in" });
    fireEvent.click(screen.getByRole("button", { name: "Skip store selection" }));
    expect(onSkip).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Continue with selected store" }));
    expect(onContinue).toHaveBeenCalledOnce();
  });
});
