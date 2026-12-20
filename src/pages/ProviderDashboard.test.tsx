import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ProviderDashboard from "./ProviderDashboard";

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  signOut: vi.fn(),
  from: vi.fn(),
  channel: vi.fn(),
  removeChannel: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getUser: mocks.getUser, signOut: mocks.signOut },
    from: mocks.from,
    channel: mocks.channel,
    removeChannel: mocks.removeChannel,
  },
}));

vi.mock("sonner", () => ({ toast: { info: vi.fn(), error: vi.fn(), success: vi.fn() } }));

const provider = {
  id: "provider-1",
  full_name: "Rishielle Giscombe",
  role: "provider",
  is_approved: true,
  is_onboarded: true,
};

const cynthiaBooking = {
  id: "cynthia-booking",
  booking_date: "2026-12-22",
  booking_time: "16:00:00",
  status: "pending",
  total_price: 550,
  completion_code: null,
  customer_address: null,
  notes: null,
  customer_id: "cynthia-1",
  payment_intent_id: null,
  customer: { full_name: "Cynthia Toledo" },
  service: { service_name: "Booking fee for a percentage", duration_minutes: 60 },
};

function mockTables(profile: typeof provider | { role: string }, bookingResult: { data: unknown[]; error: null } | { data: null; error: Error }) {
  mocks.from.mockImplementation((table: string) => {
    if (table === "profiles") {
      return {
        select: () => ({
          eq: () => ({ single: async () => ({ data: profile, error: null }) }),
        }),
      };
    }

    if (table === "bookings") {
      return {
        select: (_columns: string, options?: { head?: boolean }) => ({
          eq: () => options?.head
            ? Promise.resolve({ count: 0, error: null })
            : { order: async () => bookingResult },
        }),
      };
    }

    if (table === "notifications") {
      return {
        select: () => ({
          eq: () => ({ order: () => ({ limit: async () => ({ data: [], error: null }) }) }),
        }),
      };
    }

    if (table === "messages") {
      return {
        select: () => ({ eq: () => ({ eq: async () => ({ count: 0, error: null }) }) }),
      };
    }

    throw new Error(`Unexpected table: ${table}`);
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.signOut.mockResolvedValue({ error: null });
  const channel = { on: vi.fn(), subscribe: vi.fn() };
  channel.on.mockReturnValue(channel);
  mocks.channel.mockReturnValue(channel);
});

function renderDashboard() {
  return render(<MemoryRouter><ProviderDashboard /></MemoryRouter>);
}

describe("ProviderDashboard booking access", () => {
  it("explains that a customer login cannot show incoming stylist bookings", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: "customer-1" } } });
    mockTables({ role: "customer" }, { data: [], error: null });

    renderDashboard();

    expect(await screen.findByRole("heading", { name: "Stylist account required" })).toBeInTheDocument();
    expect(screen.getByText(/This login is a customer account/)).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Bookings" })).not.toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Switch to Stylist Login" }));
    });
    expect(mocks.signOut).toHaveBeenCalledTimes(1);
  });

  it("shows a stylist their pending client booking and confirmation action", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: provider.id } } });
    mockTables(provider, { data: [cynthiaBooking], error: null });

    renderDashboard();

    expect(await screen.findByText("Cynthia Toledo")).toBeInTheDocument();
    expect(screen.getByText("Booking fee for a percentage")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Confirm Booking" })).toBeEnabled();
  });

  it("shows a retryable error instead of claiming there are no bookings", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: provider.id } } });
    mockTables(provider, { data: null, error: new Error("Unavailable") });

    renderDashboard();

    expect(await screen.findByRole("alert")).toHaveTextContent("We couldn't load your stylist bookings");
    expect(screen.getByRole("button", { name: "Try Again" })).toBeEnabled();
    expect(screen.queryByText("No bookings yet")).not.toBeInTheDocument();
  });
});
