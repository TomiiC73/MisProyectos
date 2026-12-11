import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import "@fontsource-variable/plus-jakarta-sans";
import "./index.css";
import App from "./App.jsx";
import { Click } from "@animate-ui/react/primitives/effects/click";
import { LangProvider } from "./lib/i18n";
import ErrorBoundary from "./components/ErrorBoundary";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* Respeta prefers-reduced-motion en todas las animaciones de framer-motion (el CSS solo cubre las CSS) */}
    <MotionConfig reducedMotion="user">
      <LangProvider>
        <ErrorBoundary>
          <App />
          {/* Anillo en cada clic, en toda la página (Animate UI, "click"). */}
          <Click variant="ring" color="var(--ember)" size={40} duration={400} />
        </ErrorBoundary>
      </LangProvider>
    </MotionConfig>
  </StrictMode>,
);
