import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";


export default function PromotionListTable({ items, onDelete, onEdit, onToggleActive }) {
  return (
    <Table size="small" sx={{ borderRadius: 0 }}>
      <TableHead>
        <TableRow>
          <TableCell>Title</TableCell>
          <TableCell>Target</TableCell>
          <TableCell>Status</TableCell>
          <TableCell align="right">Actions</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {items.map((promotion) => (
          <TableRow hover key={promotion.id}>
            <TableCell>
              <Stack spacing={0.4}>
                <strong>{promotion.title}</strong>
                <span>{promotion.eyebrow}</span>
              </Stack>
            </TableCell>
            <TableCell>{promotion.target_slug}</TableCell>
            <TableCell>
              {promotion.is_active ? <Chip color="success" label="Active" size="small" /> : <Chip label="Inactive" size="small" />}
            </TableCell>
            <TableCell align="right">
              <Button onClick={() => onEdit(promotion)} size="small" variant="text">
                Edit
              </Button>
              <Button onClick={() => onToggleActive(promotion)} size="small" variant="text">
                {promotion.is_active ? "Inactivate" : "Activate"}
              </Button>
              <Button color="error" onClick={() => onDelete(promotion)} size="small" variant="text">
                Delete
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
