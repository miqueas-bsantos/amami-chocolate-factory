import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import { Outlet, useNavigate } from "react-router-dom";

import { useAdminAuth } from "../auth/AuthProvider";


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

      <Container maxWidth="lg" sx={{ pb: 6 }}>
        <Outlet />
      </Container>
    </Box>
  );
}