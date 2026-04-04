import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";

import AdminProductsPage from "../../admin/AdminProductsPage";
import { AdminAuthContext } from "../../auth/AuthProvider";


vi.mock("../../api", async () => {
  const actual = await vi.importActual("../../api");
  return {
    ...actual,
    createManagerProduct: vi.fn(async () => ({ id: 2, images: [] })),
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
      images: [
        {
          id: 11,
          file_name: "cake-1.png",
          public_url: "/uploads/products/original/cake-1.png",
          width: 1200,
          height: 900,
          is_primary: true,
          variants: [
            { surface_key: "homepage-card", variant_key: "homepage-card", public_url: "/uploads/products/homepage-card/cake-1.png", width: 352, height: 306 },
            { surface_key: "manager-table", variant_key: "manager-table", public_url: "/uploads/products/manager-table/cake-1.png", width: 72, height: 72 },
          ],
        },
      ],
    })),
    fetchManagerProducts: vi.fn(async () => ({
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
          promo: null,
        },
      ],
      page: 1,
      page_size: 20,
      total_items: 1,
      total_pages: 1,
      has_previous_page: false,
      has_next_page: false,
    })),
    reorderManagerProductImages: vi.fn(async () => ({})),
    updateManagerProduct: vi.fn(async () => ({ id: 1, images: [] })),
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


describe("Product image variants", () => {
  it("shows source dimensions and generated surface variants for a selected image", async () => {
    render(
      <AdminAuthContext.Provider value={authValue}>
        <AdminProductsPage />
      </AdminAuthContext.Provider>
    );

    await waitFor(() => expect(screen.getByText("Rose Cloud Cake")).toBeTruthy());
    fireEvent.click(screen.getByText("Edit"));

    await waitFor(() => expect(screen.getByText("Source size: 1200 x 900")).toBeTruthy());
    expect(screen.getByText("homepage-card: 352x306")).toBeTruthy();
    expect(screen.getByText("manager-table: 72x72")).toBeTruthy();
  });
});