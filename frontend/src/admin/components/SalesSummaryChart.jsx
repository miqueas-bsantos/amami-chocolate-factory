import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { toCurrencyLabel } from "../../api";
import { ManagerEmptyState } from "./ManagerPagination";


function buildLine(points, maxValue, accessor, height, width) {
  if (!points.length) {
    return "";
  }
  return points
    .map((point, index) => {
      const x = (index / Math.max(points.length - 1, 1)) * width;
      const y = height - ((accessor(point) / Math.max(maxValue, 1)) * height);
      return `${index === 0 ? "M" : "L"}${x},${y}`;
    })
    .join(" ");
}


export default function SalesSummaryChart({ points, totals }) {
  const maxValue = Math.max(...points.map((point) => Math.max(point.sold_revenue_cents, point.canceled_revenue_cents)), 0);
  if (!points.length || maxValue === 0) {
    return <ManagerEmptyState description="No sold or canceled revenue exists in the selected range." title="No sales data for this range" />;
  }

  const width = 640;
  const height = 220;

  return (
    <Stack spacing={2}>
      <Stack direction={{ sm: "row", xs: "column" }} justifyContent="space-between">
        <Typography variant="h6">Daily sales activity</Typography>
        <Typography color="text.secondary" variant="body2">
          Sold {toCurrencyLabel(totals.sold_revenue_cents)} | Canceled {toCurrencyLabel(totals.canceled_revenue_cents)}
        </Typography>
      </Stack>
      <Box sx={{ overflowX: "auto" }}>
        <svg aria-label="sales summary chart" height={height + 36} viewBox={`0 0 ${width} ${height + 36}`} width="100%">
          <path d={buildLine(points, maxValue, (point) => point.sold_revenue_cents, height, width)} fill="none" stroke="#2f1f24" strokeWidth="3" />
          <path d={buildLine(points, maxValue, (point) => point.canceled_revenue_cents, height, width)} fill="none" stroke="#d05d4d" strokeDasharray="8 6" strokeWidth="3" />
        </svg>
      </Box>
    </Stack>
  );
}