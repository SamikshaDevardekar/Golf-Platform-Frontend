import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { SectionCard } from "../../components/SectionCard";
import { api } from "../../lib/api";
import type { DashboardSummary } from "../../types";

type Props = {
  token: string;
};

export function SubscriberOverviewPage({ token }: Props) {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    void api.getDashboardSummary(token).then(setSummary).catch(() => undefined);
  }, [token]);

  const links = [
    { to: "/subscriber/profile", label: "Profile & Settings" },
    { to: "/subscriber/subscription", label: "Subscription" },
    { to: "/subscriber/scores", label: "Scores" },
    { to: "/subscriber/charity", label: "Charity Selection" },
    { to: "/subscriber/participation", label: "Participation & Winnings" }
  ];

  return (
    <SectionCard
      title="Subscriber Dashboard"
      description="Manage subscription, scores, charity preferences, and draw participation."
    >
      {summary && (
        <div className="mb-4 grid gap-2 sm:grid-cols-2 text-sm text-slate-300">
          <div className="rounded-md bg-slate-950 p-3">Subscription: {summary.subscriptionStatus} {summary.renewalDate ? `| Renewal: ${summary.renewalDate}` : ""}</div>
          <div className="rounded-md bg-slate-950 p-3">Charity: {summary.charityName ?? "Not selected"} {summary.charityPercentage ? `(${summary.charityPercentage}%)` : ""}</div>
          <div className="rounded-md bg-slate-950 p-3">Draws Entered: {summary.drawsEntered}</div>
          <div className="rounded-md bg-slate-950 p-3">Upcoming Draw: {summary.upcomingDrawDate ?? "TBD"} | Winnings: {summary.winningsCount}</div>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {links.map((item) => (
          <Link key={item.to} to={item.to} className="rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm text-slate-200 hover:bg-slate-900">
            {item.label}
          </Link>
        ))}
      </div>
    </SectionCard>
  );
}
