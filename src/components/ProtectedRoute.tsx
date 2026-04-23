import { Navigate } from "react-router-dom";

type Props = {
  token: string | null;
  isAdmin?: boolean | null;
  requireAdmin?: boolean;
  children: JSX.Element;
};

export function ProtectedRoute({ token, isAdmin, requireAdmin, children }: Props) {
  if (!token) {
    return <Navigate to="/auth/login" replace />;
  }
  if (requireAdmin && isAdmin === null) {
    return <div className="text-sm text-slate-300">Loading dashboard...</div>;
  }
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/subscriber/overview" replace />;
  }
  return children;
}
