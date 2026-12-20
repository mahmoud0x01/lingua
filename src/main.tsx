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

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <StoreProvider>
      <ToastProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ToastProvider>
    </StoreProvider>
  </StrictMode>,
);
