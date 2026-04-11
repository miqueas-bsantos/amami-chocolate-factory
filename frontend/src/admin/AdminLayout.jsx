import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import { Outlet, useNavigate } from "react-router-dom";

import { useAdminAuth } from "../auth/AuthProvider";
import ManagerCompactNavigation from "./components/ManagerCompactNavigation";
import ManagerSidebar from "./components/ManagerSidebar";


export default function AdminLayout() {
  const navigate = useNavigate();
  const { currentAdmin, signOutAdmin } = useAdminAuth();
  const theme = useTheme();
  const isExpanded = useMediaQuery(theme.breakpoints.up("md"));

  async function handleSignOut() {
    await signOutAdmin();
    navigate("/admin/login", { replace: true });
  }

  return (
    <Box sx={{ background: "linear-gradient(180deg, #fff7f2 0%, #f8ebe5 100%)", minHeight: "100vh" }}>
      <AppBar color="transparent" elevation={0} position="static">
        <Toolbar sx={{ justifyContent: "space-between", px: { sm: 4, xs: 2 }, py: 2 }}>
          <Stack alignItems="center" direction="row" spacing={1}>
            {!isExpanded && <ManagerCompactNavigation />}
            <Box>
              <Typography sx={{ letterSpacing: "0.12em" }} variant="overline">
                Admin Console
              </Typography>
              <Typography variant="h6">Amami Chocolate Factory</Typography>
            </Box>
          </Stack>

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

      {isExpanded ? (
        <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: "240px minmax(0, 1fr)", mx: "auto", maxWidth: 1400, pb: 6, px: 4, pt: 3 }}>
          <ManagerSidebar />
          <Paper elevation={0} sx={{ borderRadius: 0, minHeight: 640, p: 4 }}>
            <Outlet />
          </Paper>
        </Box>
      ) : (
        <Box sx={{ mx: "auto", maxWidth: 1400, pb: 6, px: 2, pt: 3 }}>
          <Paper elevation={0} sx={{ borderRadius: 0, minHeight: 640, p: 2.5 }}>
            <Outlet />
          </Paper>
        </Box>
      )}
    </Box>
  );
}