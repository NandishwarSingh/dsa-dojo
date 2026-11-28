import React from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider, ToastProvider } from "hosanna-ui";
import "hosanna-ui/styles.css";
import "./styles.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeProvider defaultTheme="dark">
      <ToastProvider position="top-right">
        <App />
      </ToastProvider>
    </ThemeProvider>
  </React.StrictMode>
);
