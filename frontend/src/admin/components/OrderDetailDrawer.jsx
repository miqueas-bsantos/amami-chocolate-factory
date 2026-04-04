import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { toCurrencyLabel } from "../../api";


export default function OrderDetailDrawer({ onClose, open, order }) {
  return (
    <Drawer anchor="right" onClose={onClose} open={open}>
      <Box sx={{ p: 3, width: { sm: 420, xs: 320 } }}>
        <Stack spacing={2}>
          <div>
            <Typography variant="h5">Order detail</Typography>
            <Typography color="text.secondary">{order?.order_number ?? "No order selected"}</Typography>
          </div>

          {order ? (
            <>
              <Stack spacing={0.75}>
                <Typography><strong>Customer:</strong> {order.customer_name}</Typography>
                <Typography><strong>Email:</strong> {order.customer_email}</Typography>
                <Typography><strong>Phone:</strong> {order.customer_phone || "Unavailable"}</Typography>
                <Typography><strong>Notes:</strong> {order.client_notes || "None"}</Typography>
              </Stack>
              <Divider />
              <Stack spacing={1.25}>
                {order.items.map((item) => (
                  <Stack direction="row" justifyContent="space-between" key={item.id}>
                    <Typography>{item.product_name} x {item.quantity}</Typography>
                    <Typography>{toCurrencyLabel(item.line_total_cents)}</Typography>
                  </Stack>
                ))}
              </Stack>
            </>
          ) : null}
        </Stack>
      </Box>
    </Drawer>
  );
}