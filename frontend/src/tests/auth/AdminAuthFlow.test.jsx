import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import { AdminAuthContext } from "../../auth/AuthProvider";
import { RequireAdminRoute } from "../../auth/RequireAdminRoute";


const baseValue = {
  accessToken: "",
  bootstrapSession: async () => null,
  clearAuthError: () => {},
  configurationError: "",
  confirmPasswordReset: async () => ({}),
  currentAdmin: null,
  errorMessage: "",
  login: async () => null,
  refreshIdentity: async () => null,
  requestPasswordReset: async () => ({}),
  signOutAdmin: async () => null,
  status: "signed-out",
};


function renderRoutes(value, initialEntries = ["/admin"]) {
  return render(
    <AdminAuthContext.Provider value={{ ...baseValue, ...value }}>
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route element={<RequireAdminRoute />}>
            <Route element={<div>Admin orders</div>} path="/admin/orders" />
          </Route>
          <Route element={<RequireAdminRoute mode="guest" />}>
            <Route element={<div>Admin login</div>} path="/admin/login" />
          </Route>
        </Routes>
      </MemoryRouter>
    </AdminAuthContext.Provider>
  );
}


describe("RequireAdminRoute", () => {
  it("redirects signed-out users to the admin login page", () => {
    renderRoutes({ status: "signed-out" });

    expect(screen.getByText("Admin login")).toBeTruthy();
  });

  it("redirects authenticated admins away from the login page", () => {
    renderRoutes(
      {
        currentAdmin: { display_name: "Lead Admin" },
        status: "authenticated",
      },
      ["/admin/login"]
    );

    expect(screen.getByText("Admin orders")).toBeTruthy();
  });
});