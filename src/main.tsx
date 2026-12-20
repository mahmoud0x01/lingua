import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import { INTRO_TEMPO, primeIntro } from "@/components/reactbits/introClock";
import App from "./App";
import { StoreProvider } from "@/lib/store";
import { ToastProvider } from "@/components/ui/ToastProvider";

// Start the page-load intro clock before the first paint, so CSS animation
// delays are measured from navigation rather than from React's first commit.
primeIntro();

// Publish the intro tempo to CSS before first paint, so the keyframe durations
// stretch by the same factor as the delays handed to each node.
document.documentElement.style.setProperty("--intro-tempo", String(INTRO_TEMPO));

// Mirrors the `base` in vite.config.ts so the router can never drift from it.
// BASE_URL always ends in "/", so stripping it yields "" at the host root.
const basename = import.meta.env.BASE_URL.replace(/\/$/, "") || "/";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <StoreProvider>
      <ToastProvider>
        <BrowserRouter basename={basename}>
          <App />
        </BrowserRouter>
      </ToastProvider>
    </StoreProvider>
  </StrictMode>,
);
