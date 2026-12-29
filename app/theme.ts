"use client";

import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  cssVariables: {
    colorSchemeSelector: "data",
  },
  colorSchemes: {
    light: {
      palette: {
        primary: {
          main: "#4670b4",
        },
      },
    },
    dark: true,
  },
  typography: {
    fontFamily: "var(--font-roboto)",
  },
  components: {
    MuiDrawer: {
      styleOverrides: {
        paper: ({ theme }) => ({
          ...theme.applyStyles("dark", {
            backgroundColor: "#121212",
          }),
        }),
      },
    },
  },
});

export default theme;
