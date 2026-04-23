import { useEffect, useState } from "react";
import { SectionCard } from "../../components/SectionCard";
import { api } from "../../lib/api";
import type { Winner } from "../../types";

type Props = { token: string };

export function AdminWinnersPage({ token }: Props) {
  const [winners, setWinners] = useState<Winner[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const res = await api.getWinners(token);
      setWinners(res);
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function markPaid(id: number) {
    try {
      await api.markWinnerPaid(token, id);
      await load();
      setMessage(`Winner ${id} marked as paid.`);
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  async function verify(id: number, status: "APPROVED" | "REJECTED") {
    try {
      await api.verifyWinner(token, id, status);
      await load();
      setMessage(`Winner ${id} marked as ${status}.`);
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  return (
    <SectionCard title="Winners Management" description="Review winners and mark payouts as completed.">
      <div className="space-y-2">
        {winners.map((winner) => (
          <div key={winner.id} className="flex items-center justify-between rounded-md bg-slate-950 p-3 text-sm">
            <span>
              #{winner.id} | {winner.matchCount} match | {winner.prizeAmount} | {winner.verificationStatus} | {winner.payoutStatus}
            </span>
            {winner.payoutStatus !== "PAID" && (
              <div className="flex gap-2">
                {winner.verificationStatus === "PENDING" && (
                  <>
                    <button onClick={() => void verify(winner.id, "APPROVED")} className="rounded-md bg-emerald-700 px-3 py-1">
                      Approve
                    </button>
                    <button onClick={() => void verify(winner.id, "REJECTED")} className="rounded-md bg-rose-700 px-3 py-1">
                      Reject
                    </button>
                  </>
                )}
                {winner.verificationStatus === "APPROVED" && (
                  <button onClick={() => void markPaid(winner.id)} className="rounded-md bg-cyan-600 px-3 py-1">
                    Mark Paid
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
        {winners.length === 0 && <p className="text-sm text-slate-300">No winners found.</p>}
      </div>
      {message && <p className="mt-3 text-sm text-slate-300">{message}</p>}
    </SectionCard>
  );
}
