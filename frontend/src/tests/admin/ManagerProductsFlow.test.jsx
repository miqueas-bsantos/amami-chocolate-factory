import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";

import AdminProductsPage from "../../admin/AdminProductsPage";
import { AdminAuthContext } from "../../auth/AuthProvider";


const fetchManagerProductDetail = vi.fn(async () => ({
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
  promo: { badge_text: "Seasonal", promo_description: "Promo", sale_price_cents: 4500, is_active: true },
  images: [
    { id: 11, file_name: "cake-1.png", public_url: "/images/cake-1.png", is_primary: true },
    { id: 12, file_name: "cake-2.png", public_url: "/images/cake-2.png", is_primary: false },
  ],
}));
const reorderManagerProductImages = vi.fn(async () => ({}));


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
          promo: { badge_text: "Seasonal", promo_description: "Promo", sale_price_cents: 4500, is_active: true },
        },
      ],
      page: 1,
      page_size: 20,
      total_items: 1,
      total_pages: 1,
      has_previous_page: false,
      has_next_page: false,
    })),
    fetchManagerProductDetail,
    reorderManagerProductImages,
    updateManagerProduct: vi.fn(async (_args) => ({
      id: 1,
      slug: "rose-cloud-cake",
      name: "Rose Cloud Cake",
      category: "Cake",
      collection: "Signature Cakes",
      tagline: "Updated tagline",
      description: "Layered celebration cake",
      price_cents: 4800,
      inventory_count: 12,
      accent_from: "#F8C7D8",
      accent_to: "#F7E7D5",
      promo: null,
      images: [],
    })),
    uploadManagerProductImage: vi.fn(async () => ({ id: 4 })),
    updateManagerProductImage: vi.fn(async () => ({})),
    deleteManagerProductImage: vi.fn(async () => ({})),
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


describe("ManagerProductsPage", () => {
  it("loads manager products and lets the user enter the create form", async () => {
    render(
      <AdminAuthContext.Provider value={authValue}>
        <AdminProductsPage />
      </AdminAuthContext.Provider>
    );

    await waitFor(() => expect(screen.getByText("Rose Cloud Cake")).toBeTruthy());

    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "New Cake", name: "name" } });
    expect(screen.getByDisplayValue("New Cake")).toBeTruthy();
  });

  it("reorders images with drag and drop", async () => {
    render(
      <AdminAuthContext.Provider value={authValue}>
        <AdminProductsPage />
      </AdminAuthContext.Provider>
    );

    await waitFor(() => expect(screen.getByText("Rose Cloud Cake")).toBeTruthy());
    fireEvent.click(screen.getByText("Edit"));
    await waitFor(() => expect(screen.getByText("Current images")).toBeTruthy());

    const firstImage = screen.getByTestId("product-image-11");
    const secondImage = screen.getByTestId("product-image-12");

    fireEvent.dragStart(firstImage);
    fireEvent.dragOver(secondImage);
    fireEvent.drop(secondImage);

    await waitFor(() => {
      expect(reorderManagerProductImages).toHaveBeenCalledWith(
        expect.objectContaining({ imageIds: [12, 11] })
      );
    });
  });
});