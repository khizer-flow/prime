
  import { createRoot } from "react-dom/client";
  import { AuthProvider } from "./contexts/AuthContext";
  import { Toaster } from "sonner";
  import App from "./app/App.tsx";
  import "./styles/index.css";

  createRoot(document.getElementById("root")!).render(
    <AuthProvider>
      <App />
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "11px",
            letterSpacing: "0.1em",
          },
        }}
      />
    </AuthProvider>
  );