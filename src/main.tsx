import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { App } from "./App";
import { AdminPanel } from "./AdminPanel";
import {
  AiAssistantPage,
  BudgetPlannerPage,
  VendorDirectoryPage,
} from "./FeaturePages";

const pathname = window.location.pathname.replace(/\/+$/, "") || "/";
const page =
  pathname === "/admin" ? (
    <AdminPanel />
  ) : pathname === "/vendors" ? (
    <VendorDirectoryPage />
  ) : pathname === "/ai-assistant" ? (
    <AiAssistantPage />
  ) : pathname === "/budget-planner" ? (
    <BudgetPlannerPage />
  ) : (
    <App />
  );

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {page}
  </StrictMode>
);
