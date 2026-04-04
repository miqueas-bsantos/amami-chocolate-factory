import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";

import { useAdminAuth } from "../auth/AuthProvider";


export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { confirmPasswordReset, configurationError, requestPasswordReset } = useAdminAuth();
  const [requestForm, setRequestForm] = useState({ email: "" });
  const [resetForm, setResetForm] = useState({ confirmationCode: "", newPassword: "" });
  const [requestNotice, setRequestNotice] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCodeStep, setIsCodeStep] = useState(false);

  function handleRequestChange(event) {
    setRequestForm({ email: event.target.value });
    setSubmitError("");
  }

  function handleResetChange(event) {
    const { name, value } = event.target;
    setResetForm((current) => ({ ...current, [name]: value }));
    setSubmitError("");
  }

  async function handleRequestSubmit(event) {
    event.preventDefault();
    try {
      setIsSubmitting(true);
      const result = await requestPasswordReset(requestForm.email);
      setRequestNotice(result.message);
      setIsCodeStep(true);
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResetSubmit(event) {
    event.preventDefault();
    try {
      setIsSubmitting(true);
      const result = await confirmPasswordReset(
        requestForm.email,
        resetForm.confirmationCode,
        resetForm.newPassword
      );
      navigate("/admin/login", {
        replace: true,
        state: { notice: result.message },
      });
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Box sx={{ alignItems: "center", display: "flex", justifyContent: "center", minHeight: "100vh", p: 3 }}>
      <Paper elevation={0} sx={{ borderRadius: 5, maxWidth: 560, p: { sm: 5, xs: 4 }, width: "100%" }}>
        <Stack spacing={3}>
          <Box>
            <Typography sx={{ letterSpacing: "0.12em" }} variant="overline">
              Password Recovery
            </Typography>
            <Typography gutterBottom variant="h4">
              Reset admin access
            </Typography>
            <Typography color="text.secondary">
              Request a verification code, then choose a new password for your admin account.
            </Typography>
          </Box>

          {configurationError ? <Alert severity="warning">{configurationError}</Alert> : null}
          {requestNotice ? <Alert severity="info">{requestNotice}</Alert> : null}
          {submitError ? <Alert severity="error">{submitError}</Alert> : null}

          <Stack component="form" onSubmit={isCodeStep ? handleResetSubmit : handleRequestSubmit} spacing={2}>
            <TextField label="Email" onChange={handleRequestChange} required type="email" value={requestForm.email} />
            {isCodeStep ? (
              <>
                <TextField label="Verification code" name="confirmationCode" onChange={handleResetChange} required value={resetForm.confirmationCode} />
                <TextField label="New password" name="newPassword" onChange={handleResetChange} required type="password" value={resetForm.newPassword} />
              </>
            ) : null}
            <Button disabled={isSubmitting || Boolean(configurationError)} size="large" type="submit" variant="contained">
              {isSubmitting ? "Submitting..." : isCodeStep ? "Update password" : "Send verification code"}
            </Button>
          </Stack>

          <Link component={RouterLink} to="/admin/login" underline="hover">
            Return to sign in
          </Link>
        </Stack>
      </Paper>
    </Box>
  );
}