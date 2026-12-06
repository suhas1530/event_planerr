import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { App } from "./App";
import { AdminPanel } from "./AdminPanel";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {window.location.pathname.replace(/\/+$/, "") === "/admin" ? <AdminPanel /> : <App />}
  </StrictMode>
);
