import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAdminAuth } from "./AuthProvider";


function AuthStatusPanel({ message, title }) {
  return (
    <Box sx={{ alignItems: "center", display: "flex", justifyContent: "center", minHeight: "100vh", p: 3 }}>
      <Paper elevation={0} sx={{ borderRadius: 4, maxWidth: 520, p: 4, width: "100%" }}>
        <Typography sx={{ letterSpacing: "0.08em", mb: 1 }} variant="overline">
          Admin Access
        </Typography>
        <Typography gutterBottom variant="h4">
          {title}
        </Typography>
        <Typography color="text.secondary">{message}</Typography>
      </Paper>
    </Box>
  );
}


export function RequireAdminRoute({ mode = "protected" }) {
  const location = useLocation();
  const { configurationError, status } = useAdminAuth();

  if (status === "bootstrapping") {
    return <AuthStatusPanel message="Checking the current admin session." title="Loading admin access" />;
  }

  if (status === "configuration-error") {
    return <AuthStatusPanel message={configurationError} title="Admin access unavailable" />;
  }

  if (mode === "guest") {
    if (status === "authenticated") {
      return <Navigate replace to="/admin/orders" />;
    }

    return <Outlet />;
  }

  if (status !== "authenticated") {
    return <Navigate replace state={{ from: location }} to="/admin/login" />;
  }

  return <Outlet />;
}