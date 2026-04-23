import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { PageShell } from "./components/PageShell";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { api, tokenStore } from "./lib/api";
import { AdminCharitiesPage } from "./pages/admin/AdminCharitiesPage";
import { AdminDrawsPage } from "./pages/admin/AdminDrawsPage";
import { AdminOverviewPage } from "./pages/admin/AdminOverviewPage";
import { AdminReportsPage } from "./pages/admin/AdminReportsPage";
import { AdminUsersPage } from "./pages/admin/AdminUsersPage";
import { AdminWinnersPage } from "./pages/admin/AdminWinnersPage";
import { LoginPage } from "./pages/auth/LoginPage";
import { RegisterPage } from "./pages/auth/RegisterPage";
import { HomePage } from "./pages/HomePage";
import { CharityPage } from "./pages/subscriber/CharityPage";
import { ParticipationPage } from "./pages/subscriber/ParticipationPage";
import { ProfilePage } from "./pages/subscriber/ProfilePage";
import { ScoresPage } from "./pages/subscriber/ScoresPage";
import { SubscriberOverviewPage } from "./pages/subscriber/SubscriberOverviewPage";
import { SubscriptionPage } from "./pages/subscriber/SubscriptionPage";

export function App() {
  const [token, setToken] = useState<string | null>(tokenStore.get());
  const [role, setRole] = useState<"SUBSCRIBER" | "ADMIN" | null>(null);
  const isRoleResolved = !token || role !== null;
  const isAdminResolved = role === null ? null : role === "ADMIN";

  function handleAuthenticated(nextToken: string) {
    tokenStore.set(nextToken);
    setToken(nextToken);
  }

  function handleLogout() {
    tokenStore.clear();
    setToken(null);
    setRole(null);
  }

  useEffect(() => {
    if (!token) return;
    void api.me(token)
      .then((user) => setRole(user.role))
      .catch(() => {
        tokenStore.clear();
        setToken(null);
        setRole(null);
      });
  }, [token]);

  const postLoginPath = role === "ADMIN" ? "/admin/overview" : "/subscriber/overview";

  return (
    <PageShell onLogout={handleLogout} isAuthenticated={Boolean(token) && isRoleResolved} isAdmin={role === "ADMIN"}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/auth/login"
          element={token && role ? <Navigate to={postLoginPath} replace /> : <LoginPage onAuthenticated={handleAuthenticated} />}
        />
        <Route path="/auth/register" element={token && role ? <Navigate to={postLoginPath} replace /> : <RegisterPage />} />

        <Route
          path="/subscriber/profile"
          element={<ProtectedRoute token={token}>{token ? <ProfilePage token={token} /> : <Navigate to="/auth/login" replace />}</ProtectedRoute>}
        />
        <Route
          path="/subscriber/overview"
          element={<ProtectedRoute token={token}>{token ? <SubscriberOverviewPage token={token} /> : <Navigate to="/auth/login" replace />}</ProtectedRoute>}
        />
        <Route
          path="/subscriber/subscription"
          element={<ProtectedRoute token={token}>{token ? <SubscriptionPage token={token} /> : <Navigate to="/auth/login" replace />}</ProtectedRoute>}
        />
        <Route
          path="/subscriber/scores"
          element={<ProtectedRoute token={token}>{token ? <ScoresPage token={token} /> : <Navigate to="/auth/login" replace />}</ProtectedRoute>}
        />
        <Route
          path="/subscriber/charity"
          element={<ProtectedRoute token={token}>{token ? <CharityPage token={token} /> : <Navigate to="/auth/login" replace />}</ProtectedRoute>}
        />
        <Route
          path="/subscriber/participation"
          element={<ProtectedRoute token={token}>{token ? <ParticipationPage token={token} /> : <Navigate to="/auth/login" replace />}</ProtectedRoute>}
        />

        <Route path="/admin/overview" element={<ProtectedRoute token={token} isAdmin={isAdminResolved} requireAdmin><AdminOverviewPage /></ProtectedRoute>} />
        <Route
          path="/admin/users"
          element={<ProtectedRoute token={token} isAdmin={isAdminResolved} requireAdmin>{token ? <AdminUsersPage token={token} /> : <Navigate to="/auth/login" replace />}</ProtectedRoute>}
        />
        <Route
          path="/admin/reports"
          element={<ProtectedRoute token={token} isAdmin={isAdminResolved} requireAdmin>{token ? <AdminReportsPage token={token} /> : <Navigate to="/auth/login" replace />}</ProtectedRoute>}
        />
        <Route
          path="/admin/draws"
          element={<ProtectedRoute token={token} isAdmin={isAdminResolved} requireAdmin>{token ? <AdminDrawsPage token={token} /> : <Navigate to="/auth/login" replace />}</ProtectedRoute>}
        />
        <Route
          path="/admin/winners"
          element={<ProtectedRoute token={token} isAdmin={isAdminResolved} requireAdmin>{token ? <AdminWinnersPage token={token} /> : <Navigate to="/auth/login" replace />}</ProtectedRoute>}
        />
        <Route
          path="/admin/charities"
          element={
            <ProtectedRoute token={token} isAdmin={isAdminResolved} requireAdmin>
              {token ? <AdminCharitiesPage token={token} /> : <Navigate to="/auth/login" replace />}
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </PageShell>
  );
}
