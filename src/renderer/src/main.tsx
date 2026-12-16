import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { ThemeProvider } from "./theme/ThemeProvider";
import { installViewportFit } from "./lib/viewport-fit";
import { markLaunched } from "./lib/motion";
import "./styles/index.css";

// Apply the saved theme before the first paint to avoid a light flash in dark mode.
try {
  if (localStorage.getItem("chacha20.theme") === "dark") document.documentElement.classList.add("dark");
} catch {
  /* ignore */
}

installViewportFit();

// A file dropped outside a drop zone must never make the window navigate to it.
window.addEventListener("dragover", (e) => e.preventDefault());
window.addEventListener("drop", (e) => e.preventDefault());

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>,
);

markLaunched();
