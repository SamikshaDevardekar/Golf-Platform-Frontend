import { Link } from "react-router-dom";
import { SectionCard } from "../../components/SectionCard";

export function AdminOverviewPage() {
  const modules = [
    { to: "/admin/users", label: "User Management" },
    { to: "/admin/reports", label: "Reports & Analytics" },
    { to: "/admin/draws", label: "Draw Management" },
    { to: "/admin/winners", label: "Winners Management" },
    { to: "/admin/charities", label: "Charity Management" }
  ];

  return (
    <SectionCard title="Admin Dashboard" description="Manage users, subscriptions, draws, charities, and winners.">
      <div className="grid gap-3 sm:grid-cols-2">
        {modules.map((module) => (
          <Link key={module.to} to={module.to} className="rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm text-slate-200 hover:bg-slate-900">
            {module.label}
          </Link>
        ))}
      </div>
    </SectionCard>
  );
}
