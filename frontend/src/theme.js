import { createTheme } from "@mui/material/styles";


export const appTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#a85e7c",
      dark: "#6f4354",
      light: "#d890ac",
      contrastText: "#ffffff",
    },
    text: {
      primary: "#3d2b35",
      secondary: "#7d6772",
    },
    background: {
      default: "#fff9f5",
      paper: "#fff8f3",
    },
  },
  shape: {
    borderRadius: 24,
  },
  typography: {
    fontFamily: '"Candara", "Trebuchet MS", sans-serif',
    button: {
      textTransform: "none",
      fontWeight: 600,
      letterSpacing: "0.01em",
    },
  },
});
