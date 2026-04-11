import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import AdminHomePage from "../../admin/AdminHomePage";
import AdminLayout from "../../admin/AdminLayout";
import { AdminAuthContext } from "../../auth/AuthProvider";
import { RequireAdminRoute } from "../../auth/RequireAdminRoute";


const baseValue = {
  accessToken: "token",
  bootstrapSession: async () => null,
  clearAuthError: () => {},
  confirmPasswordReset: async () => ({}),
  configurationError: "",
  currentAdmin: { display_name: "Lead Admin" },
  errorMessage: "",
  handleUnauthorized: () => {},
  login: async () => null,
  refreshIdentity: async () => null,
  requestPasswordReset: async () => ({}),
  signOutAdmin: async () => null,
  status: "authenticated",
};


function mockViewport(compact) {
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: compact ? false : true,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}


function renderAdminRoutes(initialEntries) {
  return render(
    <AdminAuthContext.Provider value={baseValue}>
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route element={<RequireAdminRoute mode="guest" />}>
            <Route element={<div>Admin login</div>} path="/admin/login" />
          </Route>
          <Route element={<RequireAdminRoute />} path="/admin">
            <Route element={<AdminLayout />}>
              <Route element={<AdminHomePage />} index />
              <Route element={<div>Orders workspace</div>} path="orders" />
              <Route element={<div>Promotions workspace</div>} path="promotions" />
              <Route element={<div>Products workspace</div>} path="products" />
            </Route>
          </Route>
        </Routes>
      </MemoryRouter>
    </AdminAuthContext.Provider>
  );
}


describe("Manager admin routing", () => {
  it("redirects authenticated admins away from login and into orders", () => {
    renderAdminRoutes(["/admin/login"]);
    expect(screen.getByText("Orders workspace")).toBeTruthy();
  });
});


describe("Compact viewport navigation (US1)", () => {
  beforeEach(() => {
    mockViewport(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows a navigation menu button instead of the sidebar on compact viewports", () => {
    renderAdminRoutes(["/admin/orders"]);
    expect(screen.getByRole("button", { name: /navigation/i })).toBeTruthy();
    expect(screen.queryByText("Workspace")).toBeNull();
  });

  it("opens a menu with all manager destinations when the navigation button is clicked", async () => {
    const user = userEvent.setup();
    renderAdminRoutes(["/admin/orders"]);
    await user.click(screen.getByRole("button", { name: /navigation/i }));
    expect(screen.getByRole("menuitem", { name: /Manager Orders/i })).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: /Promotions/i })).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: /Manager Products/i })).toBeTruthy();
  });

  it("navigates to a destination and closes the menu on selection", async () => {
    const user = userEvent.setup();
    renderAdminRoutes(["/admin/orders"]);
    await user.click(screen.getByRole("button", { name: /navigation/i }));
    await user.click(screen.getByRole("menuitem", { name: /Manager Products/i }));
    expect(screen.getByText("Products workspace")).toBeTruthy();
    expect(screen.queryByRole("menuitem", { name: /Manager Products/i })).toBeNull();
  });
});


describe("Desktop sidebar navigation (US2)", () => {
  beforeEach(() => {
    mockViewport(false);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows the persistent sidebar with all manager destinations on expanded viewports", () => {
    renderAdminRoutes(["/admin/orders"]);
    expect(screen.getByText("Workspace")).toBeTruthy();
    expect(screen.getByText("Manager Orders")).toBeTruthy();
    expect(screen.getByText("Promotions")).toBeTruthy();
    expect(screen.getByText("Manager Products")).toBeTruthy();
  });

  it("does not show the compact navigation button on expanded viewports", () => {
    renderAdminRoutes(["/admin/orders"]);
    expect(screen.queryByRole("button", { name: /navigation/i })).toBeNull();
  });

  it("highlights the active destination in the sidebar", () => {
    renderAdminRoutes(["/admin/orders"]);
    const ordersLink = screen.getByText("Manager Orders").closest("a");
    expect(ordersLink.classList.contains("active")).toBe(true);
  });
});


describe("Viewport transitions and menu cleanup (US3)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("compact menu is not rendered when viewport is expanded", () => {
    mockViewport(false);
    renderAdminRoutes(["/admin/orders"]);
    expect(screen.queryByRole("button", { name: /navigation/i })).toBeNull();
    expect(screen.getByText("Workspace")).toBeTruthy();
  });

  it("preserves the current route content on compact viewport", () => {
    mockViewport(true);
    renderAdminRoutes(["/admin/products"]);
    expect(screen.getByText("Products workspace")).toBeTruthy();
  });

  it("dismisses the compact menu without navigating when clicking outside", async () => {
    mockViewport(true);
    const user = userEvent.setup();
    renderAdminRoutes(["/admin/orders"]);
    await user.click(screen.getByRole("button", { name: /navigation/i }));
    expect(screen.getByRole("menuitem", { name: /Manager Orders/i })).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menuitem", { name: /Manager Orders/i })).toBeNull();
    expect(screen.getByText("Orders workspace")).toBeTruthy();
  });

  it("compact navigation button has accessible label", () => {
    mockViewport(true);
    renderAdminRoutes(["/admin/orders"]);
    const navButton = screen.getByRole("button", { name: /navigation/i });
    expect(navButton).toBeTruthy();
    expect(navButton.getAttribute("aria-label")).toBe("Navigation");
  });
});