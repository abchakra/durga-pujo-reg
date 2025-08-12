import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { TicketProvider } from "./TicketContext";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <TicketProvider>
      <App />
    </TicketProvider>
  </StrictMode>
);
