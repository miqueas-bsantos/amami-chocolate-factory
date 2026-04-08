import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";

import { toCurrencyLabel } from "../../api";
import { selectProductImageVariant } from "../../image/selectProductImageVariant";


export default function ProductListTable({ items, onEdit, onSetHero }) {
  return (
    <Table size="small" sx={{ borderRadius: 0 }}>
      <TableHead>
        <TableRow>
          <TableCell>Product</TableCell>
          <TableCell>Collection</TableCell>
          <TableCell>Price</TableCell>
          <TableCell>Inventory</TableCell>
          <TableCell>Promo</TableCell>
          <TableCell align="right">Actions</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {items.map((product) => (
          <TableRow key={product.id} hover>
            <TableCell>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                <Box
                  alt={product.name}
                  component="img"
                  src={selectProductImageVariant(product.image_variants, "manager-table", product.primary_image_url || "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==")}
                  sx={{ display: "block", flexShrink: 0, height: 56, objectFit: "cover", width: 56 }}
                />
                <Stack spacing={0.5}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                    <strong>{product.name}</strong>
                    {product.is_hero ? <Chip color="warning" label="Hero" size="small" /> : null}
                  </Stack>
                  <span>{product.tagline}</span>
                </Stack>
              </Stack>
            </TableCell>
            <TableCell>{product.collection}</TableCell>
            <TableCell>{toCurrencyLabel(product.price_cents)}</TableCell>
            <TableCell>{product.inventory_count}</TableCell>
            <TableCell>
              {product.promo?.is_active ? <Chip label={product.promo.badge_text || "Promo"} size="small" /> : "-"}
            </TableCell>
            <TableCell align="right">
              <Button onClick={() => onSetHero(product.id)} size="small" variant="text">
                {product.is_hero ? "Hero Active" : "Set as Hero"}
              </Button>
              <Button onClick={() => onEdit(product)} size="small" variant="text">
                Edit
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}