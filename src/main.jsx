import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { CartProvider } from "./hooks/useCart";
import AppRoutes from "./routes/AppRoutes";
import ScrollToTop from "./components/ScrollToTop";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <HelmetProvider>
      <BrowserRouter>

        <ScrollToTop />

        <CartProvider>
          <AppRoutes />
        </CartProvider>

      </BrowserRouter>
    </HelmetProvider>
  </React.StrictMode>
);