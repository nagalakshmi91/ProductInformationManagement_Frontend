import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./index.css";
import { AuthProvider } from "./contexts/AuthContext";
import { ToastProvider } from "./contexts/ToastContext";
import App from "./App";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import ProductEdit from "./pages/ProductEdit";
import ImportUpload from "./pages/ImportUpload";
import ImportMapping from "./pages/ImportMapping";
import ImportReview from "./pages/ImportReview";
import ImportStatus from "./pages/ImportStatus";
import Media from "./pages/Media";
import Categories from "./pages/Categories";
import Audit from "./pages/Audit";
import Settings from "./pages/Settings";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<App />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="products" element={<Products />} />
              <Route path="products/:id" element={<ProductEdit />} />
              <Route path="imports" element={<ImportUpload />} />
              <Route path="imports/:id/mapping" element={<ImportMapping />} />
              <Route path="imports/:id/review" element={<ImportReview />} />
              <Route path="imports/:id" element={<ImportStatus />} />
              <Route path="media" element={<Media />} />
              <Route path="categories" element={<Categories />} />
              <Route path="audit" element={<Audit />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  </React.StrictMode>
);
