import { useEffect, useState } from "react";
import { SectionCard } from "../../components/SectionCard";
import { api } from "../../lib/api";
import type { Winner } from "../../types";

type Props = {
  token: string;
};

export function ParticipationPage({ token }: Props) {
  const [winners, setWinners] = useState<Winner[]>([]);
  const [proofByWinner, setProofByWinner] = useState<Record<number, string>>({});
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const res = await api.getMyWinners(token);
      setWinners(res);
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function submitProof(winnerId: number) {
    const proofUrl = proofByWinner[winnerId]?.trim();
    if (!proofUrl) {
      setMessage("Please add a proof URL before submitting.");
      return;
    }
    try {
      await api.submitWinnerProof(token, winnerId, proofUrl);
      await load();
      setMessage("Proof submitted. Awaiting admin review.");
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  return (
    <SectionCard
      title="Participation & Winnings"
      description="Use this page to understand your draw lifecycle and what happens next."
    >
      <div className="grid gap-3 sm:grid-cols-3 text-sm text-slate-300">
        <div className="rounded-md bg-slate-950 p-3">
          <p className="font-medium text-slate-100">1) Activate Subscription</p>
          <p className="mt-1">Go to Subscription and activate your monthly or yearly plan.</p>
        </div>
        <div className="rounded-md bg-slate-950 p-3">
          <p className="font-medium text-slate-100">2) Select Charity</p>
          <p className="mt-1">Choose a charity and donation percentage to complete participation setup.</p>
        </div>
        <div className="rounded-md bg-slate-950 p-3">
          <p className="font-medium text-slate-100">3) Wait for Draw Results</p>
          <p className="mt-1">After monthly draw publish, your participation and winnings appear here.</p>
        </div>
      </div>
      <p className="mt-4 text-sm text-slate-300">
        Next step right now: finish Subscription and Charity Selection. This page updates automatically when draw and winner data is published.
      </p>
      <div className="mt-4 space-y-2">
        <p className="text-sm font-medium text-slate-100">My Winnings</p>
        {winners.map((winner) => (
          <div key={winner.id} className="rounded-md bg-slate-950 p-3 text-sm text-slate-300">
            <p>
              Winner #{winner.id} | Match: {winner.matchCount} | Prize: {winner.prizeAmount} | Verification: {winner.verificationStatus} | Payout: {winner.payoutStatus}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <input
                className="w-full rounded-md bg-slate-900 p-2 text-sm sm:w-96"
                placeholder="Proof URL (screenshot link)"
                value={proofByWinner[winner.id] ?? winner.proofUrl ?? ""}
                onChange={(e) => setProofByWinner((prev) => ({ ...prev, [winner.id]: e.target.value }))}
              />
              <button className="rounded-md bg-cyan-600 px-3 py-2 text-sm" onClick={() => void submitProof(winner.id)}>
                Submit Proof
              </button>
            </div>
          </div>
        ))}
        {winners.length === 0 && <p className="text-sm text-slate-300">No winnings yet. You will see entries after draw publish.</p>}
      </div>
      {message && <p className="mt-3 text-sm text-slate-300">{message}</p>}
    </SectionCard>
  );
}
