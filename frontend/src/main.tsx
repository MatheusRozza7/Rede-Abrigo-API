import React from "react";
import ReactDOM from "react-dom/client";
import { createTheme, CssBaseline, StyledEngineProvider, ThemeProvider } from "@mui/material";
import App from "./App";
import "./index.css";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#1351B4",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#168821",
    },
    warning: {
      main: "#FFCD07",
      contrastText: "#1E1E1E",
    },
    info: {
      main: "#071D41",
    },
    background: {
      default: "#FFFFFF",
      paper: "#FFFFFF",
    },
  },
  shape: {
    borderRadius: 14,
  },
  typography: {
    fontFamily: '"Manrope", "Segoe UI", sans-serif',
    h1: {
      fontFamily: '"Sora", "Segoe UI", sans-serif',
      fontWeight: 700,
      letterSpacing: "-0.02em",
    },
    h2: {
      fontFamily: '"Sora", "Segoe UI", sans-serif',
      fontWeight: 700,
      letterSpacing: "-0.01em",
    },
    h3: {
      fontFamily: '"Sora", "Segoe UI", sans-serif',
      fontWeight: 700,
    },
  },
});

ReactDOM.createRoot(document.getElementById("app")!).render(
  <React.StrictMode>
    <StyledEngineProvider injectFirst>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <App />
      </ThemeProvider>
    </StyledEngineProvider>
  </React.StrictMode>,
);
