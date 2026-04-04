import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";

import AdminOrdersPage from "../../admin/AdminOrdersPage";
import { AdminAuthContext } from "../../auth/AuthProvider";


const fetchManagerOrders = vi.fn(async ({ page = 1, search = "" }) => {
  const normalizedSearch = search.trim().toLowerCase();

  if (normalizedSearch === "customer1@example.com") {
    return {
      items: [
        {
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
        },
      ],
      page,
      page_size: 20,
      total_items: 1,
      total_pages: 1,
      has_previous_page: false,
      has_next_page: false,
      search_term: search,
    };
  }

  if (normalizedSearch === "missing") {
    return {
      items: [],
      page,
      page_size: 20,
      total_items: 0,
      total_pages: 1,
      has_previous_page: false,
      has_next_page: false,
      search_term: search,
    };
  }

  return {
    items: [
      {
        id: page,
        order_number: page === 1 ? "SEED-0001" : "SEED-0002",
        created_at: "2026-04-04 10:00:00",
        status: "pending",
        subtotal_cents: 7200,
        cart_item_count: 3,
        client_notes: "Gift wrap this order.",
        customer_name: page === 1 ? "Manager Customer 1" : "Manager Customer 2",
        customer_email: page === 1 ? "customer1@example.com" : "customer2@example.com",
        customer_phone: "+55 11 90000-0000",
      },
    ],
    page,
    page_size: 20,
    total_items: 21,
    total_pages: 2,
    has_previous_page: page > 1,
    has_next_page: page < 2,
    search_term: search,
  };
});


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
    fetchManagerOrders,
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


describe("AdminOrdersPage search", () => {
  it("resets to page one and restores the default list when the search is cleared", async () => {
    render(
      <AdminAuthContext.Provider value={authValue}>
        <AdminOrdersPage />
      </AdminAuthContext.Provider>
    );

    await waitFor(() => expect(screen.getByText("SEED-0001")).toBeTruthy());

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => {
      expect(fetchManagerOrders).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2, search: "" }));
    });

    fireEvent.change(screen.getByLabelText("Search orders"), { target: { value: "customer1@example.com" } });
    await waitFor(() => {
      expect(fetchManagerOrders).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, search: "customer1@example.com" }));
    });
    expect(screen.getByText("Manager Customer 1")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Search orders"), { target: { value: "missing" } });
    await waitFor(() => expect(screen.getByText("No orders match this search")).toBeTruthy());

    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    await waitFor(() => {
      expect(fetchManagerOrders).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, search: "" }));
    });
    expect(screen.getByText("SEED-0001")).toBeTruthy();
  });
});