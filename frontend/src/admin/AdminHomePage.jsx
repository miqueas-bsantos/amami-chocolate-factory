import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { useAdminAuth } from "../auth/AuthProvider";


export default function AdminHomePage() {
  const { currentAdmin, errorMessage, refreshIdentity } = useAdminAuth();

  return (
    <Stack spacing={3} sx={{ py: 4 }}>
      <Box>
        <Typography sx={{ letterSpacing: "0.08em" }} variant="overline">
          Protected landing page
        </Typography>
        <Typography gutterBottom variant="h3">
          Welcome back, {currentAdmin?.display_name ?? "Admin"}
        </Typography>
        <Typography color="text.secondary">
          Your session has been verified against Cognito-backed admin access control.
        </Typography>
      </Box>

      {errorMessage ? <Alert severity="warning">{errorMessage}</Alert> : null}

      <Grid container spacing={3}>
        <Grid item md={7} xs={12}>
          <Card elevation={0} sx={{ borderRadius: 4 }}>
            <CardContent>
              <Typography gutterBottom variant="h5">
                Current admin identity
              </Typography>
              <Stack spacing={1.5}>
                <Typography>
                  <strong>Email:</strong> {currentAdmin?.email ?? "Unavailable"}
                </Typography>
                <Typography>
                  <strong>Subject:</strong> {currentAdmin?.subject ?? "Unavailable"}
                </Typography>
                <Stack direction="row" flexWrap="wrap" gap={1}>
                  {(currentAdmin?.groups ?? []).map((group) => (
                    <Chip key={group} label={group} size="small" />
                  ))}
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid item md={5} xs={12}>
          <Card elevation={0} sx={{ borderRadius: 4 }}>
            <CardContent>
              <Typography gutterBottom variant="h5">
                Session controls
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 2 }}>
                Refresh the current admin identity to confirm the browser session is still valid.
              </Typography>
              <Button onClick={() => refreshIdentity()} variant="contained">
                Refresh session
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
}