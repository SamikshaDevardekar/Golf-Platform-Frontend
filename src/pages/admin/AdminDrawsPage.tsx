import { useState } from "react";
import { SectionCard } from "../../components/SectionCard";
import { api } from "../../lib/api";

type Props = { token: string };

export function AdminDrawsPage({ token }: Props) {
  const [drawId, setDrawId] = useState<number | "">("");
  const [message, setMessage] = useState("");

  async function simulate(mode: "random" | "algorithmic") {
    try {
      const draw = await api.simulateDraw(token, mode);
      setDrawId(draw.id);
      setMessage(`Simulated ${mode} draw. Generated draw id ${draw.id}.`);
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  async function publish() {
    if (drawId === "") return;
    try {
      await api.publishDraw(token, Number(drawId));
      setMessage(`Published draw ${drawId}.`);
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  return (
    <SectionCard title="Draw Management" description="Run simulations and publish monthly draw results.">
      <div className="flex flex-wrap gap-3">
        <button onClick={() => void simulate("random")} className="rounded-md bg-blue-600 px-3 py-2 text-sm">Simulate Random</button>
        <button onClick={() => void simulate("algorithmic")} className="rounded-md bg-indigo-600 px-3 py-2 text-sm">Simulate Algorithmic</button>
        <input type="number" className="rounded-md bg-slate-950 p-2 text-sm" value={drawId} onChange={(e) => setDrawId(Number(e.target.value))} placeholder="Draw id" />
        <button onClick={() => void publish()} className="rounded-md bg-emerald-600 px-3 py-2 text-sm">Publish</button>
      </div>
      {message && <p className="mt-3 text-sm text-slate-300">{message}</p>}
    </SectionCard>
  );
}
