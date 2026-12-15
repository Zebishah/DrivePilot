import type React from "react";
import { RouterProvider } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./store";
import { ThemeProvider } from "@mui/material";
import theme from "./themes/theme";
import router from "./routes";
import { AuthProvider } from "./context/AuthProvider";
import { useAuth } from "./context/AuthContext";
import { ApolloProvider } from "@apollo/client";
import { Toaster } from "react-hot-toast";

const AppContent: React.FC = () => {
  const { client } = useAuth();

  return (
    <ApolloProvider client={client}>
      <ThemeProvider theme={theme}>
        <Provider store={store}>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: "var(--ws-elevated, #ffffff)",
                color: "var(--ws-ink, #111827)",
                border: "1px solid var(--ws-border, #e2e8f0)",
                borderRadius: "12px",
                padding: "12px 16px",
                maxWidth: "min(420px, calc(100vw - 32px))",
              },
            }}
          />
          <RouterProvider router={router} />
        </Provider>
      </ThemeProvider>
    </ApolloProvider>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
