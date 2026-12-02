import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { registerSW } from "virtual:pwa-register";
import { applyTheme, loadTheme } from "./game/theme";
import "./styles.css";

applyTheme(loadTheme());


createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Offline registration must not prevent the game from mounting.
try {
  registerSW({ immediate: true });
} catch {
  // Online gameplay remains available without a service worker.
}
