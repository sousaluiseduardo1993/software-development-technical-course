import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "@/App";
import { AppProviders } from "@/app/providers/AppProviders";
import { AppErrorBoundary } from "@/app/providers/AppErrorBoundary";
import { BootErrorScreen } from "@/app/providers/BootErrorScreen";
import { getRuntimeConfig } from "@/services/config/runtime";
import "@/styles/index.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Elemento #root não encontrado.");
}

const root = createRoot(rootElement);

try {
  getRuntimeConfig();
  root.render(
    <StrictMode>
      <AppErrorBoundary>
        <AppProviders>
          <App />
        </AppProviders>
      </AppErrorBoundary>
    </StrictMode>
  );
} catch (error) {
  root.render(<BootErrorScreen error={error} />);
}
