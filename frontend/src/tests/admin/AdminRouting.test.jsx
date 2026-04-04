import { render, screen } from "@testing-library/react";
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