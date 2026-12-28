import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import PrivateRoute from "../components/auth/PrivateRoute";
import MainLayout from "../layout/MainLayout";
import { FullPageLoader } from "../components/common/GlobalLoader";

// Lazy-loaded pages for optimal bundle splitting
const LandingPage = lazy(() => import("../pages/LandingPage"));
const Login = lazy(() => import("../pages/Login"));
const SignupPage = lazy(() => import("../pages/SignupPage"));
const AccessDenied = lazy(() => import("../pages/AccessDenied"));
const NotFound = lazy(() => import("../pages/NotFound"));

const Dashboard = lazy(() => import("../pages/dashboard/Dashboard"));
const ProductsPage = lazy(() => import("../pages/products/ProductsPage"));
const OrdersPage = lazy(() => import("../pages/orders/OrdersPage"));
const StocksPage = lazy(() => import("../pages/stocks/StocksPage"));
const UsersPage = lazy(() => import("../pages/users/UserPage"));
const AiAssistantPage = lazy(() => import("../pages/ai/AiAssistantPage"));
const ProfilePage = lazy(() => import("../pages/profile/ProfilePage"));

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<FullPageLoader />}>
        <Routes>
          {/* Public Marketing & Auth Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/access-denied" element={<AccessDenied />} />

          {/* Protected Workspace Shell */}
          <Route
            element={
              <PrivateRoute>
                <MainLayout />
              </PrivateRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />

            <Route
              path="/products"
              element={
                <PrivateRoute roles={["admin", "sales", "warehouse", "viewer"]}>
                  <ProductsPage />
                </PrivateRoute>
              }
            />

            <Route
              path="/orders"
              element={
                <PrivateRoute roles={["admin", "sales", "viewer"]}>
                  <OrdersPage />
                </PrivateRoute>
              }
            />

            <Route
              path="/stock"
              element={
                <PrivateRoute roles={["admin", "warehouse"]}>
                  <StocksPage />
                </PrivateRoute>
              }
            />

            <Route
              path="/users"
              element={
                <PrivateRoute roles={["admin"]}>
                  <UsersPage />
                </PrivateRoute>
              }
            />

            <Route path="/ai-assistant" element={<AiAssistantPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          {/* Convenient alias */}
          <Route path="/home" element={<Navigate to="/" replace />} />

          {/* 404 Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default AppRoutes;
