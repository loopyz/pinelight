/// <reference types="vite/client" />
import { TrevoProvider } from "@trevosdk/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import "./styles.css";

const trevoApiKey = import.meta.env.VITE_TREVO_API_KEY;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {trevoApiKey ? (
      <TrevoProvider apiKey={trevoApiKey}>
        <App />
      </TrevoProvider>
    ) : (
      <App />
    )}
  </StrictMode>,
);
