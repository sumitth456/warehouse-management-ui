import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute, RoleGuard } from "./components/ProtectedRoute";
import { AppLayout } from "./layouts/AppLayout";
import { AdminUsersPage } from "./pages/AdminUsersPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { HomePage } from "./pages/HomePage";
import { LoadPalletPage } from "./pages/LoadPalletPage";
import { LoginPage } from "./pages/LoginPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ShuttlePage } from "./pages/ShuttlePage";
import { UnauthorizedPage } from "./pages/UnauthorizedPage";
import { WarehouseMapPage } from "./pages/WarehouseMapPage";
import { useAuth } from "./context/AuthContext";

function LoginRedirect({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <LoginRedirect>
            <LoginPage />
          </LoginRedirect>
        }
      />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="warehouse" element={<WarehouseMapPage />} />
          <Route
            path="load-pallet"
            element={
              <RoleGuard roles={["ADMIN", "TECHNICIAN"]}>
                <LoadPalletPage />
              </RoleGuard>
            }
          />
          <Route path="shuttle" element={<ShuttlePage />} />
          <Route
            path="analytics"
            element={
              <RoleGuard roles={["ADMIN", "AUDITOR"]}>
                <AnalyticsPage />
              </RoleGuard>
            }
          />
          <Route
            path="admin/users"
            element={
              <RoleGuard roles={["ADMIN"]}>
                <AdminUsersPage />
              </RoleGuard>
            }
          />
          <Route path="unauthorized" element={<UnauthorizedPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}