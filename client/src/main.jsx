import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";

import { store } from "./store/store";
import { AuthProvider } from "./context/AuthContext";
import App from "./App";

import "./index.css";
import "./assets/styles/global.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <App />
          <Toaster
            position="top-right"
            richColors
            closeButton
            toastOptions={{
              style: {
                fontFamily: '"Inter", system-ui, sans-serif',
                borderRadius: "14px",
              },
            }}
          />
        </AuthProvider>
      </MotionConfig>
    </Provider>
  </StrictMode>
);
