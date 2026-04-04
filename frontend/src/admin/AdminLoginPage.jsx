import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";

import { useAdminAuth } from "../auth/AuthProvider";


function resolveDestination(from) {
  if (!from) {
    return "/admin/orders";
  }

  return `${from.pathname ?? "/admin"}${from.search ?? ""}${from.hash ?? ""}`;
}


export default function AdminLoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { clearAuthError, completeNewPassword, configurationError, errorMessage, login, signInChallenge } = useAdminAuth();
  const [form, setForm] = useState({ email: "", password: "", newPassword: "" });
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const destination = resolveDestination(location.state?.from);
  const notice = location.state?.notice;
  const isNewPasswordStep = signInChallenge?.type === "NEW_PASSWORD_REQUIRED";

  function handleChange(event) {
    const { name, value } = event.target;
    clearAuthError();
    setSubmitError("");
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      setIsSubmitting(true);
      setSubmitError("");
      const result = isNewPasswordStep
        ? await completeNewPassword(form.newPassword)
        : await login(form.email, form.password);

      if (result?.status === "challenge") {
        setForm((current) => ({ ...current, password: "" }));
        return;
      }

      navigate(destination, { replace: true });
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Box sx={{ alignItems: "center", display: "flex", justifyContent: "center", minHeight: "100vh", p: 3 }}>
      <Paper elevation={0} sx={{ borderRadius: 5, maxWidth: 520, p: { sm: 5, xs: 4 }, width: "100%" }}>
        <Stack spacing={3}>
          <Box>
            <Typography sx={{ letterSpacing: "0.12em" }} variant="overline">
              {isNewPasswordStep ? "Set a new password" : "Admin Sign In"}
            </Typography>
            <Typography gutterBottom variant="h4">
              {isNewPasswordStep ? "Update your temporary password" : "Access the Amami admin area"}
            </Typography>
            <Typography color="text.secondary">
              {isNewPasswordStep
                ? "Cognito requires a new password before your admin session can continue."
                : "Sign in with your approved admin account to access protected pages."}
            </Typography>
          </Box>

          {notice ? <Alert severity="success">{notice}</Alert> : null}
          {configurationError ? <Alert severity="warning">{configurationError}</Alert> : null}
          {errorMessage ? <Alert severity="info">{errorMessage}</Alert> : null}
          {submitError ? <Alert severity="error">{submitError}</Alert> : null}
          {isNewPasswordStep ? <Alert severity="info">Complete the required new-password step for {signInChallenge.email}.</Alert> : null}

          <Stack component="form" onSubmit={handleSubmit} spacing={2}>
            <TextField autoComplete="username" disabled={isNewPasswordStep} label="Username" name="email" onChange={handleChange} required type="text" value={isNewPasswordStep ? signInChallenge.email : form.email} />
            {isNewPasswordStep ? (
              <TextField autoComplete="new-password" label="New password" name="newPassword" onChange={handleChange} required type="password" value={form.newPassword} />
            ) : (
              <TextField autoComplete="current-password" label="Password" name="password" onChange={handleChange} required type="password" value={form.password} />
            )}
            <Button disabled={isSubmitting || Boolean(configurationError)} size="large" type="submit" variant="contained">
              {isSubmitting ? (isNewPasswordStep ? "Updating password..." : "Signing in...") : (isNewPasswordStep ? "Save new password" : "Sign in")}
            </Button>
          </Stack>

          {isNewPasswordStep ? null : (
            <Link component={RouterLink} to="/admin/forgot-password" underline="hover">
              Forgot your password?
            </Link>
          )}
        </Stack>
      </Paper>
    </Box>
  );
}