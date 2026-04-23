import { useEffect, useState } from "react";
import { SectionCard } from "../../components/SectionCard";
import { api } from "../../lib/api";
import type { AdminReport } from "../../types";

type Props = { token: string };

export function AdminReportsPage({ token }: Props) {
  const [report, setReport] = useState<AdminReport | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    void api.getAdminReport(token).then(setReport).catch((e: Error) => setMessage(e.message));
  }, [token]);

  return (
    <SectionCard title="Reports & Analytics" description="Totals for users, subscriptions, charities, and winners.">
      {report ? (
        <div className="grid gap-3 sm:grid-cols-2 text-sm text-slate-300">
          <div className="rounded-md bg-slate-950 p-3">Total Users: {report.totalUsers}</div>
          <div className="rounded-md bg-slate-950 p-3">Total Subscriptions: {report.totalSubscriptions}</div>
          <div className="rounded-md bg-slate-950 p-3">Total Winners: {report.totalWinners}</div>
          <div className="rounded-md bg-slate-950 p-3">Total Charities: {report.totalCharities}</div>
          <div className="rounded-md bg-slate-950 p-3">Total Prize Pool Distributed: {report.totalPrizePool}</div>
          <div className="rounded-md bg-slate-950 p-3">Pending Winner Verifications: {report.pendingVerifications}</div>
          <div className="rounded-md bg-slate-950 p-3">Charity Contribution Totals: {report.charityContributionTotals}</div>
          <div className="rounded-md bg-slate-950 p-3">Total Draws Run: {report.totalDraws}</div>
        </div>
      ) : (
        <p className="text-sm text-slate-300">{message || "Loading report..."}</p>
      )}
    </SectionCard>
  );
}
