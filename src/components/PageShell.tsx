import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";

const navItem =
  "rounded-md px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700/60 hover:text-white transition";

type Props = {
  children: ReactNode;
  onLogout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
};

export function PageShell({ children, onLogout, isAuthenticated, isAdmin }: Props) {
  const location = useLocation();
  const dashboardPath = isAdmin ? "/admin/overview" : "/subscriber/overview";
  const showBackToDashboard = isAuthenticated && location.pathname !== dashboardPath;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between">
          <span className="text-lg font-semibold text-white">Golf Platform</span>
          <nav className="flex flex-wrap items-center gap-2">
            <Link to="/" className={navItem}>
              Home
            </Link>
            {!isAuthenticated && (
              <>
                <Link to="/auth/login" className={navItem}>
                  Login
                </Link>
                <Link to="/auth/register" className={navItem}>
                  Register
                </Link>
              </>
            )}
            {isAuthenticated && !isAdmin && (
              <Link to="/subscriber/overview" className={navItem}>
                Subscriber
              </Link>
            )}
            {isAuthenticated && isAdmin && (
              <Link to="/admin/overview" className={navItem}>
                Admin
              </Link>
            )}
            {showBackToDashboard && (
              <Link to={dashboardPath} className={navItem}>
                Back to Dashboard
              </Link>
            )}
            {isAuthenticated && (
              <button className={navItem} onClick={onLogout} type="button">
                Logout
              </button>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
