import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import "@fontsource-variable/plus-jakarta-sans";
import "./index.css";
import App from "./App.jsx";
import { LangProvider } from "./lib/i18n";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* Respeta prefers-reduced-motion en todas las animaciones de framer-motion (el CSS solo cubre las CSS) */}
    <MotionConfig reducedMotion="user">
      <LangProvider>
        <App />
      </LangProvider>
    </MotionConfig>
  </StrictMode>,
);
