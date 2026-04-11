import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { NavLink } from "react-router-dom";

import { managerDestinations } from "../managerNavigation";


export default function ManagerSidebar() {
  return (
    <Paper elevation={0} sx={{ alignSelf: "start", borderRadius: 0, overflowX: "auto", p: 2 }}>
      <Typography sx={{ letterSpacing: "0.14em", mb: 2 }} variant="overline">
        Workspace
      </Typography>
      <Stack direction="column" spacing={1.25}>
        {managerDestinations.map((item) => (
          <Box
            component={NavLink}
            key={item.path}
            sx={{
              "&.active": {
                backgroundColor: "#2f1f24",
                color: "#fffaf5",
              },
              borderRadius: 0,
              color: "text.primary",
              display: "block",
              p: 2,
              textDecoration: "none",
              transition: "background-color 150ms ease, color 150ms ease",
            }}
            to={item.path}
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