import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { AuthProvider } from "./components/AuthContext.tsx";
import GlobalSnackbarProvider from "./components/GlobalSnackBar.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <GlobalSnackbarProvider>
        <App />
      </GlobalSnackbarProvider>
    </AuthProvider>
  </StrictMode>
);
