import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";

import AdminOrdersPage from "../../admin/AdminOrdersPage";
import { AdminAuthContext } from "../../auth/AuthProvider";


vi.mock("../../api", async () => {
  const actual = await vi.importActual("../../api");
  return {
    ...actual,
    fetchManagerOrderDetail: vi.fn(async () => ({
      id: 1,
      order_number: "SEED-0001",
      created_at: "2026-04-04 10:00:00",
      status: "pending",
      subtotal_cents: 7200,
      cart_item_count: 3,
      client_notes: "Gift wrap this order.",
      customer_name: "Manager Customer 1",
      customer_email: "customer1@example.com",
      customer_phone: "+55 11 90000-0000",
      items: [{ id: 1, product_name: "Rose Cloud Cake", quantity: 1, line_total_cents: 4800 }],
    })),
    fetchManagerOrders: vi.fn(async () => ({
      items: [{ id: 1, order_number: "SEED-0001", created_at: "2026-04-04 10:00:00", status: "pending", subtotal_cents: 7200, cart_item_count: 3, client_notes: "Gift wrap this order." }],
      page: 1,
      page_size: 20,
      total_items: 1,
      total_pages: 1,
      has_previous_page: false,
      has_next_page: false,
    })),
    fetchManagerSalesSummary: vi.fn(async () => ({
      start_date: "2026-03-06",
      end_date: "2026-04-04",
      points: [{ date: "2026-04-04", sold_order_count: 1, sold_revenue_cents: 7200, canceled_order_count: 0, canceled_revenue_cents: 0 }],
      totals: { sold_revenue_cents: 7200, canceled_revenue_cents: 0, sold_order_count: 1, canceled_order_count: 0 },
    })),
    updateManagerOrderStatus: vi.fn(async () => ({ id: 1, status: "sold" })),
  };
});


const authValue = {
  accessToken: "token",
  bootstrapSession: async () => null,
  clearAuthError: () => {},
  configurationError: "",
  confirmPasswordReset: async () => ({}),
  currentAdmin: { display_name: "Lead Admin" },
  errorMessage: "",
  handleUnauthorized: () => {},
  login: async () => null,
  refreshIdentity: async () => null,
  requestPasswordReset: async () => ({}),
  signOutAdmin: async () => null,
  status: "authenticated",
};


describe("AdminOrdersPage", () => {
  it("renders orders and opens detail view", async () => {
    render(
      <AdminAuthContext.Provider value={authValue}>
        <AdminOrdersPage />
      </AdminAuthContext.Provider>
    );

    await waitFor(() => expect(screen.getByText("SEED-0001")).toBeTruthy());
    fireEvent.click(screen.getByText("View"));
    await waitFor(() => expect(screen.getByText("Order detail")).toBeTruthy());
  });
});