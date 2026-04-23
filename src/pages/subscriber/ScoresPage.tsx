import { FormEvent, useEffect, useState } from "react";
import { SectionCard } from "../../components/SectionCard";
import { api } from "../../lib/api";
import type { Score } from "../../types";

type Props = { token: string };

export function ScoresPage({ token }: Props) {
  const [scores, setScores] = useState<Score[]>([]);
  const [value, setValue] = useState(36);
  const [date, setDate] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  async function loadScores() {
    try {
      const res = await api.getScores(token);
      setScores(res);
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  useEffect(() => {
    void loadScores();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      await api.addScore(token, value, date);
      await loadScores();
      setMessage("Score saved.");
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  async function onUpdate(scoreId: number) {
    try {
      await api.updateScore(token, scoreId, value, date);
      await loadScores();
      setEditingId(null);
      setMessage("Score updated.");
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  async function onDelete(scoreId: number) {
    try {
      await api.deleteScore(token, scoreId);
      await loadScores();
      setMessage("Score deleted.");
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  return (
    <SectionCard title="Score Management" description="Add and edit stableford scores (1-45). System retains latest 5 only.">
      <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-3">
        <input type="number" min={1} max={45} className="rounded-md bg-slate-950 p-2 text-sm" value={value} onChange={(e) => setValue(Number(e.target.value))} />
        <input type="date" className="rounded-md bg-slate-950 p-2 text-sm" value={date} onChange={(e) => setDate(e.target.value)} />
        <button className="rounded-md bg-emerald-600 px-3 py-2 text-sm">Save Score</button>
      </form>
      <ul className="mt-4 space-y-1 text-sm text-slate-300">
        {scores.map((score) => (
          <li key={score.id} className="flex flex-wrap items-center gap-2 rounded-md bg-slate-950 p-2">
            <span>{score.date} - {score.value}</span>
            <button
              className="rounded-md bg-indigo-700 px-2 py-1 text-xs"
              onClick={() => {
                setEditingId(score.id);
                setValue(score.value);
                setDate(score.date);
              }}
            >
              Edit
            </button>
            <button className="rounded-md bg-rose-700 px-2 py-1 text-xs" onClick={() => void onDelete(score.id)}>
              Delete
            </button>
            {editingId === score.id && (
              <button className="rounded-md bg-cyan-700 px-2 py-1 text-xs" onClick={() => void onUpdate(score.id)}>
                Save Edit
              </button>
            )}
          </li>
        ))}
      </ul>
      {message && <p className="mt-3 text-sm text-slate-300">{message}</p>}
    </SectionCard>
  );
}
