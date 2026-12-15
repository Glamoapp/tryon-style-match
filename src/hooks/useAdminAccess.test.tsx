import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode } from "react";
import { useAdminAccess } from "./useAdminAccess";

const mocks = vi.hoisted(() => ({ getUser: vi.fn(), from: vi.fn(), maybeSingle: vi.fn(), onAuthStateChange: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  auth: { getUser: mocks.getUser, onAuthStateChange: mocks.onAuthStateChange }, from: mocks.from,
} }));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } });
  const chain = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), maybeSingle: mocks.maybeSingle };
  mocks.from.mockReturnValue(chain);
});
afterEach(cleanup);

function checkAccess() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return renderHook(() => useAdminAccess(), { wrapper: ({ children }: { children: ReactNode }) =>
    <QueryClientProvider client={client}>{children}</QueryClientProvider> });
}

describe("About admin access", () => {
  it("denies visitors without reading roles", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: null });
    const { result } = checkAccess();
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.isAdmin).toBe(false);
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("denies signed-in customers", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: "customer" } }, error: null });
    mocks.maybeSingle.mockResolvedValue({ data: null, error: null });
    const { result } = checkAccess();
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.isAdmin).toBe(false);
  });
  it("allows only a server-confirmed admin role", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: "admin" } }, error: null });
    mocks.maybeSingle.mockResolvedValue({ data: { role: "admin" }, error: null });
    const { result } = checkAccess();
    await waitFor(() => expect(result.current.isAdmin).toBe(true));
    expect(mocks.from).toHaveBeenCalledWith("user_roles");
    expect(mocks.from.mock.results[0].value.eq).toHaveBeenCalledWith("user_id", "admin");
    expect(mocks.from.mock.results[0].value.eq).toHaveBeenCalledWith("role", "admin");
  });
  it("fails closed when role verification fails", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: "admin" } }, error: null });
    mocks.maybeSingle.mockResolvedValue({ data: null, error: { message: "Unavailable" } });
    const { result } = checkAccess();
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.isAdmin).toBe(false);
  });
  it("does not trust a user returned with an authentication error", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: "admin" } }, error: { message: "Invalid session" } });
    const { result } = checkAccess();
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.isAdmin).toBe(false);
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("revokes admin access when the admin signs out", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: "admin" } }, error: null });
    mocks.maybeSingle.mockResolvedValue({ data: { role: "admin" }, error: null });
    const { result } = checkAccess();
    await waitFor(() => expect(result.current.isAdmin).toBe(true));
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: null });
    act(() => mocks.onAuthStateChange.mock.calls[0][0]("SIGNED_OUT"));
    await waitFor(() => expect(result.current.isAdmin).toBe(false));
    await waitFor(() => expect(mocks.getUser).toHaveBeenCalledTimes(2));
    expect(result.current.isAdmin).toBe(false);
  });
});