import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import "./index.css";
import { UpdatePrompt } from "./lib/pwa/UpdatePrompt.tsx";
import { router } from "./lib/router.tsx";

const el = document.getElementById("root");
if (el) {
  createRoot(el).render(
    <StrictMode>
      <RouterProvider router={router} />
      <UpdatePrompt />
    </StrictMode>,
  );
}
