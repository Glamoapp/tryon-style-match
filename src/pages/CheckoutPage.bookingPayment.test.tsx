import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import CheckoutPage from "./CheckoutPage";

const mocks = vi.hoisted(() => ({
  invoke: vi.fn(),
  update: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    // A guest: nobody is signed in.
    auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null } }) },
    from: vi.fn(() => ({ update: mocks.update })),
    functions: { invoke: mocks.invoke },
    rpc: vi.fn(),
  },
}));

vi.mock("@/components/Navbar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("@stripe/stripe-js", () => ({ loadStripe: vi.fn(() => Promise.resolve(null)) }));
vi.mock("@stripe/react-stripe-js", () => ({
  Elements: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  PaymentElement: () => null,
  useStripe: () => ({ confirmPayment: vi.fn().mockResolvedValue({}) }),
  useElements: () => ({ submit: vi.fn().mockResolvedValue({}) }),
}));

const state = {
  services: [
    { serviceName: "Sew-in", providerName: "Test Stylist", date: "2026-12-22", time: "4:00 PM", price: 550 },
  ],
  bookingIds: ["7cb4b04f-f56b-4244-8b7b-aab722a069b3"],
  customerName: "Guest Client",
  customerEmail: "guest@example.com",
};

describe("paying for a booking as a guest", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.invoke.mockImplementation((name: string) =>
      Promise.resolve(
        name === "create-payment-intent"
          ? { data: { clientSecret: "pi_test_secret_abc", paymentIntentId: "pi_test123" }, error: null }
          : { data: { success: true }, error: null },
      ),
    );
  });

  afterEach(cleanup);

  it("ties the payment to the booking and has the server mark it paid", async () => {
    const { container } = render(
      <MemoryRouter initialEntries={[{ pathname: "/checkout", state }]}>
        <Routes>
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/booking-tracker" element={<div>tracker</div>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: /continue to payment/i }));

    await waitFor(() =>
      expect(mocks.invoke).toHaveBeenCalledWith(
        "create-payment-intent",
        expect.objectContaining({ body: expect.objectContaining({ bookingIds: state.bookingIds }) }),
      ),
    );

    await waitFor(() => expect(container.querySelector("form")).not.toBeNull());
    fireEvent.submit(container.querySelector("form")!);

    await waitFor(() =>
      expect(mocks.invoke).toHaveBeenCalledWith("confirm-booking-payment", {
        body: { paymentIntentId: "pi_test123" },
      }),
    );
    // The browser never writes the payment onto the booking itself.
    expect(mocks.update).not.toHaveBeenCalled();
    expect(await screen.findByText("tracker")).toBeInTheDocument();
  });
});
