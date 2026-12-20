import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import CheckoutPage from "./CheckoutPage";

const checkoutMocks = vi.hoisted(() => ({
  invoke: vi.fn(),
  rpc: vi.fn(),
  popup: {
    document: { write: vi.fn() },
    location: { href: "" },
    close: vi.fn(),
  },
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: {
          user: {
            id: "reward-owner",
            email: "customer@example.com",
            user_metadata: { full_name: "Reward Customer" },
          },
        },
      }),
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          eq: vi.fn().mockResolvedValue({ count: 1 }),
        })),
      })),
    })),
    functions: { invoke: checkoutMocks.invoke },
    rpc: checkoutMocks.rpc,
  },
}));

vi.mock("@/components/Navbar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("@stripe/stripe-js", () => ({ loadStripe: vi.fn(() => Promise.resolve(null)) }));
vi.mock("@stripe/react-stripe-js", () => ({
  Elements: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  PaymentElement: () => null,
  useStripe: () => null,
  useElements: () => null,
}));

const services = [
  {
    serviceName: "Sew-in",
    providerName: "Test Stylist",
    date: "2026-12-22",
    time: "12:00",
    price: 200,
  },
  {
    serviceName: "Wig install",
    providerName: "Test Stylist",
    date: "2026-12-23",
    time: "12:00",
    price: 100,
  },
];

describe("Klarna referral rewards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    checkoutMocks.popup.location.href = "";
    checkoutMocks.invoke.mockResolvedValue({
      data: { url: "https://checkout.stripe.com/c/pay/cs_test_reward" },
      error: null,
    });
    vi.spyOn(window, "open").mockReturnValue(checkoutMocks.popup as unknown as Window);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("opens Klarna without redeeming the reward before payment", async () => {
    render(
      <MemoryRouter initialEntries={[{ pathname: "/checkout", state: { services } }]}>
        <Routes>
          <Route path="/checkout" element={<CheckoutPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const rewardButton = await screen.findByRole("button", {
      name: "You earned a free service for referring 5 friends — tap to use it",
    });
    fireEvent.click(rewardButton);
    expect(screen.getByText("Free service reward applied")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Klarna/ }));

    await waitFor(() => {
      expect(checkoutMocks.invoke).toHaveBeenCalledWith(
        "unified-checkout",
        expect.objectContaining({
          body: expect.objectContaining({
            preferredPaymentMethod: "klarna",
            useReferralReward: true,
          }),
        }),
      );
    });
    expect(checkoutMocks.rpc).not.toHaveBeenCalled();
    expect(checkoutMocks.popup.location.href).toBe("https://checkout.stripe.com/c/pay/cs_test_reward");
  });
});
