import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";


export function ManagerEmptyState({ description, title }) {
  return (
    <Stack spacing={1} sx={{ alignItems: "flex-start", border: "1px dashed rgba(47, 31, 36, 0.2)", borderRadius: 4, p: 3 }}>
      <Typography variant="h6">{title}</Typography>
      <Typography color="text.secondary">{description}</Typography>
    </Stack>
  );
}


export default function ManagerPagination({ hasNextPage, hasPreviousPage, onPageChange, page, totalPages }) {
  return (
    <Box sx={{ alignItems: "center", display: "flex", justifyContent: "space-between", mt: 3 }}>
      <Typography color="text.secondary" variant="body2">
        Page {page} of {totalPages}
      </Typography>
      <Stack direction="row" spacing={1}>
        <Button disabled={!hasPreviousPage} onClick={() => onPageChange(page - 1)} variant="outlined">
          Previous
        </Button>
        <Button disabled={!hasNextPage} onClick={() => onPageChange(page + 1)} variant="contained">
          Next
        </Button>
      </Stack>
    </Box>
  );
}