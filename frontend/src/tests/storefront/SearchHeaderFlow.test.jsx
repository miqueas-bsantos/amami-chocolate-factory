import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { vi } from "vitest";

import SearchResultsPage from "../../search/SearchResultsPage";
import { CartProvider } from "../../hooks/useCart";


vi.mock("../../api", async () => {
  const actual = await vi.importActual("../../api");
  return {
    ...actual,
    addCartItem: vi.fn(async (productId) => ({ message: "Rose Cloud Cake added to cart.", product_id: productId, quantity: 1 })),
    fetchProductSearch: vi.fn(async (query) => {
      const normalized = query.trim().toLowerCase();
      if (normalized === "rose") {
        return {
          items: [
            {
              accent_from: "#F8C7D8",
              accent_to: "#F7E7D5",
              category: "Cake",
              id: 1,
              image_url: "/rose.jpg",
              inventory_count: 12,
              name: "Rose Cloud Cake",
              price_cents: 4800,
              price_label: "$48.00",
              slug: "rose-cloud-cake",
              tagline: "Vanilla sponge with lychee cream and rose glaze.",
              collection: "Signature Cakes",
            },
          ],
          normalized_query: "rose",
          query,
          total_items: 1,
        };
      }
      return { items: [], normalized_query: normalized, query, total_items: 0 };
    }),
  };
});


describe("Search header flow", () => {
  it("lists matching products after typing at least 2 characters", async () => {
    render(
      <CartProvider>
        <MemoryRouter initialEntries={["/"]}>
          <Routes>
            <Route element={<SearchResultsPage />} path="/search" />
            <Route element={<div>Product detail</div>} path="/products/:slug" />
            <Route element={<SearchResultsPage />} path="/" />
          </Routes>
        </MemoryRouter>
      </CartProvider>
    );

    fireEvent.focus(screen.getByLabelText("Search products"));
    fireEvent.change(screen.getByLabelText("Search products"), { target: { value: "ro" } });

    await waitFor(() => {
      expect(screen.getAllByText("Rose Cloud Cake").length).toBeGreaterThan(0);
    });
  });

  it("submits a header query and shows matching search results", async () => {
    render(
      <CartProvider>
        <MemoryRouter initialEntries={["/search"]}>
          <Routes>
            <Route element={<SearchResultsPage />} path="/search" />
            <Route element={<div>Product detail</div>} path="/products/:slug" />
          </Routes>
        </MemoryRouter>
      </CartProvider>
    );

    fireEvent.change(screen.getByLabelText("Search products"), { target: { value: "rose" } });
    fireEvent.submit(screen.getByRole("search"));

    await waitFor(() => {
      expect(screen.getByText("Rose Cloud Cake")).toBeTruthy();
    });
    expect(screen.getByText("1 matching products")).toBeTruthy();
  });
});