import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { NavLink } from "react-router-dom";


const navItems = [
  { description: "Overview, status control, and sales activity", label: "Manager Orders", to: "/admin/orders" },
  { description: "Create, inactivate, and remove campaign promotions", label: "Promotions", to: "/admin/promotions" },
  { description: "Create, edit, promote, and upload images", label: "Manager Products", to: "/admin/products" },
];


export default function ManagerSidebar() {
  return (
    <Paper elevation={0} sx={{ alignSelf: "start", borderRadius: 0, overflowX: "auto", p: 2 }}>
      <Typography sx={{ letterSpacing: "0.14em", mb: 2 }} variant="overline">
        Workspace
      </Typography>
      <Stack direction={{ lg: "column", xs: "row" }} spacing={1.25}>
        {navItems.map((item) => (
          <Box
            component={NavLink}
            key={item.to}
            sx={{
              "&.active": {
                backgroundColor: "#2f1f24",
                color: "#fffaf5",
              },
              borderRadius: 0,
              color: "text.primary",
              display: "block",
              minWidth: { lg: "auto", xs: 210 },
              p: 2,
              textDecoration: "none",
              transition: "background-color 150ms ease, color 150ms ease",
            }}
            to={item.to}
          >
            <Typography fontWeight={700}>{item.label}</Typography>
            <Typography color="inherit" sx={{ opacity: 0.74 }} variant="body2">
              {item.description}
            </Typography>
          </Box>
        ))}
      </Stack>
    </Paper>
  );
}