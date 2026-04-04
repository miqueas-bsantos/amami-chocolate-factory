import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";

import AdminProductsPage from "../../admin/AdminProductsPage";
import { AdminAuthContext } from "../../auth/AuthProvider";


const fetchManagerProducts = vi.fn(async ({ page = 1, search = "" }) => {
  const normalizedSearch = search.trim().toLowerCase();

  if (normalizedSearch === "rose") {
    return {
      items: [
        {
          id: 1,
          slug: "rose-cloud-cake",
          name: "Rose Cloud Cake",
          category: "Cake",
          collection: "Signature Cakes",
          tagline: "Vanilla sponge",
          description: "Layered celebration cake",
          price_cents: 4800,
          inventory_count: 12,
          accent_from: "#F8C7D8",
          accent_to: "#F7E7D5",
          primary_image_url: null,
          promo: null,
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
        slug: page === 1 ? "citrus-bloom-tart" : "midnight-ganache-bar",
        name: page === 1 ? "Citrus Bloom Tart" : "Midnight Ganache Bar",
        category: "Tart",
        collection: "Seasonal",
        tagline: "Bright citrus finish",
        description: "Default catalog listing",
        price_cents: 3900,
        inventory_count: 9,
        accent_from: "#111111",
        accent_to: "#222222",
        primary_image_url: null,
        promo: null,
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
    createManagerProduct: vi.fn(async () => ({
      id: 99,
      slug: "new-cake",
      name: "New Cake",
      category: "Cake",
      collection: "New Collection",
      tagline: "Fresh from the test suite",
      description: "Test product",
      price_cents: 5500,
      inventory_count: 8,
      accent_from: "#111111",
      accent_to: "#222222",
      promo: null,
      images: [],
    })),
    deleteManagerProductImage: vi.fn(async () => ({})),
    fetchManagerProductDetail: vi.fn(async () => ({
      id: 1,
      slug: "rose-cloud-cake",
      name: "Rose Cloud Cake",
      category: "Cake",
      collection: "Signature Cakes",
      tagline: "Vanilla sponge",
      description: "Layered celebration cake",
      price_cents: 4800,
      inventory_count: 12,
      accent_from: "#F8C7D8",
      accent_to: "#F7E7D5",
      promo: null,
      images: [],
    })),
    fetchManagerProducts,
    reorderManagerProductImages: vi.fn(async () => ({})),
    updateManagerProduct: vi.fn(async () => ({})),
    updateManagerProductImage: vi.fn(async () => ({})),
    uploadManagerProductImage: vi.fn(async () => ({})),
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


describe("AdminProductsPage search", () => {
  it("resets to page one and restores the default list when the search is cleared", async () => {
    render(
      <AdminAuthContext.Provider value={authValue}>
        <AdminProductsPage />
      </AdminAuthContext.Provider>
    );

    await waitFor(() => expect(screen.getByText("Citrus Bloom Tart")).toBeTruthy());

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => {
      expect(fetchManagerProducts).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2, search: "" }));
    });

    fireEvent.change(screen.getByLabelText("Search products"), { target: { value: "rose" } });
    await waitFor(() => {
      expect(fetchManagerProducts).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, search: "rose" }));
    });
    expect(screen.getByText("Rose Cloud Cake")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Search products"), { target: { value: "missing" } });
    await waitFor(() => expect(screen.getByText("No products match this search")).toBeTruthy());

    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    await waitFor(() => {
      expect(fetchManagerProducts).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, search: "" }));
    });
    expect(screen.getByText("Citrus Bloom Tart")).toBeTruthy();
  });
});