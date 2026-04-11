import { useLocation } from "react-router-dom";

export const managerDestinations = [
  { id: "orders", description: "Overview, status control, and sales activity", label: "Manager Orders", path: "/admin/orders" },
  { id: "promotions", description: "Create, inactivate, and remove campaign promotions", label: "Promotions", path: "/admin/promotions" },
  { id: "products", description: "Create, edit, promote, and upload images", label: "Manager Products", path: "/admin/products" },
];

export function useActiveDestination() {
  const { pathname } = useLocation();
  return managerDestinations.find((dest) => pathname.startsWith(dest.path)) ?? null;
}
