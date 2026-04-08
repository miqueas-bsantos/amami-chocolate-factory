import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import { Outlet, useNavigate } from "react-router-dom";

import { useAdminAuth } from "../auth/AuthProvider";
import ManagerSidebar from "./components/ManagerSidebar";


export default function AdminLayout() {
  const navigate = useNavigate();
  const { currentAdmin, signOutAdmin } = useAdminAuth();

  async function handleSignOut() {
    await signOutAdmin();
    navigate("/admin/login", { replace: true });
  }

  return (
    <Box sx={{ background: "linear-gradient(180deg, #fff7f2 0%, #f8ebe5 100%)", minHeight: "100vh" }}>
      <AppBar color="transparent" elevation={0} position="static">
        <Toolbar sx={{ justifyContent: "space-between", px: { sm: 4, xs: 2 }, py: 2 }}>
          <Box>
            <Typography sx={{ letterSpacing: "0.12em" }} variant="overline">
              Admin Console
            </Typography>
            <Typography variant="h6">Amami Chocolate Factory</Typography>
          </Box>

          <Stack alignItems={{ sm: "center", xs: "flex-end" }} direction={{ sm: "row", xs: "column" }} spacing={2}>
            <Typography color="text.secondary" variant="body2">
              {currentAdmin?.display_name ?? "Admin"}
            </Typography>
            <Button onClick={handleSignOut} variant="outlined">
              Sign out
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { md: "240px minmax(0, 1fr)", xs: "1fr" }, mx: "auto", maxWidth: 1400, pb: 6, px: { md: 4, xs: 2 }, pt: 3 }}>
        <ManagerSidebar />
        <Paper elevation={0} sx={{ borderRadius: 0, minHeight: 640, p: { md: 4, xs: 2.5 } }}>
          <Outlet />
        </Paper>
      </Box>
    </Box>
  );
}