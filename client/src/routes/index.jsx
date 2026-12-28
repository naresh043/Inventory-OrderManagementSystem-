import { useContext } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/Login";
import AccessDenied from "../pages/AccessDenied";
import NotFound from "../pages/NotFound";
import PrivateRoute from "../components/auth/PrivateRoute";
import MainLayout from "../layout/MainLayout";

import ProductsPage from "../pages/products/ProductsPage";
import UsersPage from "../pages/users/UserPage";
import StocksPage from "../pages/stocks/StocksPage";
import OrdersPage from "../pages/orders/OrdersPage";

import { roleDashboardMap } from "../utils/roleDashboardMap";
import { AuthContext } from "../context/authContextValue";

const RoleDashboard = () => {
  const { user } = useContext(AuthContext);
  const Dashboard = roleDashboardMap[user?.role];

  return Dashboard ? <Dashboard /> : <Navigate to="/login" />;
};

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/access-denied" element={<AccessDenied />} />

        {/* Protected */}
        <Route
          element={
            <PrivateRoute>
              <MainLayout />
            </PrivateRoute>
          }
        >
          {/* 🔥 SINGLE DASHBOARD ROUTE */}
          <Route index element={<RoleDashboard />} />

          {/* USERS (ADMIN ONLY) */}
          <Route
            path="/users"
            element={
              <PrivateRoute roles={["admin"]}>
                <UsersPage />
              </PrivateRoute>
            }
          />

          {/* PRODUCTS (ADMIN, SALES, VIEWER) */}
          <Route
            path="/products"
            element={
              <PrivateRoute roles={["admin", "sales", "viewer","warehouse"]}>
                <ProductsPage />
              </PrivateRoute>
            }
          />

          {/* ORDERS (ADMIN, SALES, VIEWER) */}
          <Route
            path="/orders"
            element={
              <PrivateRoute roles={["admin", "sales", "viewer"]}>
                <OrdersPage />
              </PrivateRoute>
            }
          />

          {/* STOCK (ADMIN, WAREHOUSE) */}
          <Route
            path="/stock"
            element={
              <PrivateRoute roles={["admin", "warehouse"]}>
                <StocksPage />
              </PrivateRoute>
            }
          />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
