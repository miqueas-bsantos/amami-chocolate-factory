import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  fetchManagerOrderDetail,
  fetchManagerOrders,
  fetchManagerSalesSummary,
  toCurrencyLabel,
  updateManagerOrderStatus,
} from "../api";
import { useAdminAuth } from "../auth/AuthProvider";
import OrderDetailDrawer from "./components/OrderDetailDrawer";
import ManagerPagination, { ManagerEmptyState } from "./components/ManagerPagination";
import ManagerSearchField from "./components/ManagerSearchField";
import SalesSummaryChart from "./components/SalesSummaryChart";


function defaultDateRange() {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - 29);
  return {
    end_date: endDate.toISOString().slice(0, 10),
    start_date: startDate.toISOString().slice(0, 10),
  };
}


export default function AdminOrdersPage() {
  const { accessToken, handleUnauthorized } = useAdminAuth();
  const [page, setPage] = useState(1);
  const [ordersPage, setOrdersPage] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [ordersError, setOrdersError] = useState("");
  const [salesError, setSalesError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [salesSummary, setSalesSummary] = useState({ points: [], totals: { sold_revenue_cents: 0, canceled_revenue_cents: 0 } });
  const [dateRange, setDateRange] = useState(() => defaultDateRange());

  const loadOrders = useCallback(async (nextPage = page) => {
    try {
      setOrdersError("");
      const payload = await fetchManagerOrders({
        accessToken,
        onUnauthorized: handleUnauthorized,
        page: nextPage,
        search: searchTerm,
      });
      setOrdersPage(payload);
    } catch (error) {
      setOrdersError(error.message);
    }
  }, [accessToken, handleUnauthorized, page, searchTerm]);

  const loadSalesSummary = useCallback(async () => {
    try {
      setSalesError("");
      const payload = await fetchManagerSalesSummary({
        accessToken,
        onUnauthorized: handleUnauthorized,
        startDate: dateRange.start_date,
        endDate: dateRange.end_date,
      });
      setSalesSummary(payload);
    } catch (error) {
      setSalesError(error.message);
    }
  }, [accessToken, dateRange.end_date, dateRange.start_date, handleUnauthorized]);

  useEffect(() => {
    loadOrders(page);
  }, [loadOrders, page]);

  useEffect(() => {
    loadSalesSummary();
  }, [loadSalesSummary]);

  async function handleOpenDetail(orderId) {
    try {
      const detail = await fetchManagerOrderDetail({ accessToken, onUnauthorized: handleUnauthorized, orderId });
      setSelectedOrder(detail);
      setIsDrawerOpen(true);
    } catch (error) {
      setOrdersError(error.message);
    }
  }

  async function handleStatusChange(orderId, nextStatus) {
    try {
      await updateManagerOrderStatus({ accessToken, onUnauthorized: handleUnauthorized, orderId, status: nextStatus });
      await loadOrders(page);
      if (selectedOrder?.id === orderId) {
        await handleOpenDetail(orderId);
      }
      await loadSalesSummary();
    } catch (error) {
      setOrdersError(error.message);
    }
  }

  function handleSearchChange(nextValue) {
    setSearchTerm(nextValue);
    setPage(1);
  }

  function handleSearchClear() {
    setSearchTerm("");
    setPage(1);
  }

  const orderItems = ordersPage?.items ?? [];
  const statusOptions = useMemo(() => ["pending", "sold", "canceled"], []);

  return (
    <Stack spacing={4}>
      <Box>
        <Typography sx={{ letterSpacing: "0.08em" }} variant="overline">
          Manager Orders
        </Typography>
        <Typography gutterBottom variant="h4">
          Orders overview
        </Typography>
        <Typography color="text.secondary">
          Review daily order activity, adjust supported statuses, and inspect each cart in detail.
        </Typography>
      </Box>

      <ManagerSearchField
        label="Search orders"
        onChange={handleSearchChange}
        onClear={handleSearchClear}
        placeholder="Filter by order number, customer name, email, or phone"
        value={searchTerm}
      />

      {ordersError ? <Alert severity="warning">{ordersError}</Alert> : null}
      {salesError ? <Alert severity="warning">{salesError}</Alert> : null}

      <Grid container spacing={3}>
        <Grid item lg={8} xs={12}>
          {orderItems.length ? (
            <>
              <Table size="small" sx={{ borderRadius: 0 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Order</TableCell>
                    <TableCell>Date sold</TableCell>
                    <TableCell>Cart items</TableCell>
                    <TableCell>Client notes</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Total</TableCell>
                    <TableCell align="right">Details</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {orderItems.map((order) => (
                    <TableRow key={order.id} hover>
                      <TableCell>
                        <Stack spacing={0.25}>
                          <strong>{order.order_number}</strong>
                          {order.customer_name ? <Typography variant="body2">{order.customer_name}</Typography> : null}
                          {order.customer_email ? <Typography color="text.secondary" variant="caption">{order.customer_email}</Typography> : null}
                        </Stack>
                      </TableCell>
                      <TableCell>{order.created_at.slice(0, 10)}</TableCell>
                      <TableCell>{order.cart_item_count}</TableCell>
                      <TableCell>{order.client_notes || "-"}</TableCell>
                      <TableCell>
                        <TextField onChange={(event) => handleStatusChange(order.id, event.target.value)} select size="small" value={order.status}>
                          {statusOptions.map((status) => (
                            <MenuItem key={status} value={status}>{status}</MenuItem>
                          ))}
                        </TextField>
                      </TableCell>
                      <TableCell>{toCurrencyLabel(order.subtotal_cents)}</TableCell>
                      <TableCell align="right">
                        <Button onClick={() => handleOpenDetail(order.id)} size="small" variant="text">
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <ManagerPagination
                hasNextPage={ordersPage.has_next_page}
                hasPreviousPage={ordersPage.has_previous_page}
                onPageChange={setPage}
                page={ordersPage.page}
                totalPages={ordersPage.total_pages}
              />
            </>
          ) : (
            <ManagerEmptyState
              description={searchTerm.trim()
                ? "Try a different order number or customer identifier."
                : "Orders will appear here once new checkouts arrive or seeded manager orders are available."}
              title={searchTerm.trim() ? "No orders match this search" : "No orders to review"}
            />
          )}
        </Grid>
        <Grid item lg={4} xs={12}>
          <Stack spacing={2}>
            <Typography variant="h6">Sales summary</Typography>
            <Stack direction={{ sm: "row", xs: "column" }} spacing={1.5}>
              <TextField InputLabelProps={{ shrink: true }} label="Start date" name="start_date" onChange={(event) => setDateRange((current) => ({ ...current, start_date: event.target.value }))} type="date" value={dateRange.start_date} />
              <TextField InputLabelProps={{ shrink: true }} label="End date" name="end_date" onChange={(event) => setDateRange((current) => ({ ...current, end_date: event.target.value }))} type="date" value={dateRange.end_date} />
            </Stack>
            <SalesSummaryChart points={salesSummary.points} totals={salesSummary.totals} />
          </Stack>
        </Grid>
      </Grid>

      <OrderDetailDrawer onClose={() => setIsDrawerOpen(false)} open={isDrawerOpen} order={selectedOrder} />
    </Stack>
  );
}