import { useEffect, useState } from "react";
import { SectionCard } from "../../components/SectionCard";
import { api } from "../../lib/api";
import type { ManagedUser, Score } from "../../types";

type Props = {
  token: string;
};

export function AdminUsersPage({ token }: Props) {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [selectedUser, setSelectedUser] = useState<ManagedUser | null>(null);
  const [scores, setScores] = useState<Score[]>([]);
  const [scoreEdits, setScoreEdits] = useState<Record<number, { value: number; date: string }>>({});
  const [subscriptionStatus, setSubscriptionStatus] = useState<string>("N/A");
  const [message, setMessage] = useState("");

  async function loadUsers() {
    try {
      setUsers(await api.getAdminUsers(token));
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  useEffect(() => {
    void loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function selectUser(user: ManagedUser) {
    setSelectedUser(user);
    try {
      const [userScores, subscription] = await Promise.all([
        api.getAdminUserScores(token, user.id),
        api.getAdminUserSubscription(token, user.id)
      ]);
      setScores(userScores);
      setScoreEdits(Object.fromEntries(userScores.map((s) => [s.id, { value: s.value, date: s.date }])));
      setSubscriptionStatus(subscription?.status ?? "INACTIVE");
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  async function saveUser() {
    if (!selectedUser) return;
    try {
      const updated = await api.updateAdminUser(token, selectedUser.id, {
        name: selectedUser.name,
        email: selectedUser.email,
        role: selectedUser.role,
        active: selectedUser.active
      });
      setSelectedUser(updated);
      await loadUsers();
      setMessage("User updated successfully.");
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  async function updateScore(scoreId: number, value: number, date: string) {
    try {
      await api.updateAdminScore(token, scoreId, value, date);
      if (selectedUser) {
        setScores(await api.getAdminUserScores(token, selectedUser.id));
      }
      setMessage("Score updated.");
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  async function deleteScore(scoreId: number) {
    try {
      await api.deleteAdminScore(token, scoreId);
      if (selectedUser) {
        setScores(await api.getAdminUserScores(token, selectedUser.id));
      }
      setMessage("Score deleted.");
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  async function manageSubscription(action: "cancel" | "reactivate") {
    if (!selectedUser) return;
    try {
      if (action === "cancel") {
        await api.cancelAdminUserSubscription(token, selectedUser.id);
      } else {
        await api.reactivateAdminUserSubscription(token, selectedUser.id);
      }
      const current = await api.getAdminUserSubscription(token, selectedUser.id);
      setSubscriptionStatus(current?.status ?? "INACTIVE");
      await loadUsers();
      setMessage(`Subscription ${action}d.`);
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  return (
    <SectionCard title="User Management" description="View/edit users, scores, and subscriptions.">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          {users.map((user) => (
            <button
              key={user.id}
              className="w-full rounded-md bg-slate-950 p-3 text-left text-sm text-slate-200"
              onClick={() => void selectUser(user)}
            >
              {user.name} ({user.email}) | {user.role} | {user.subscriptionStatus}
            </button>
          ))}
        </div>

        <div className="space-y-3 rounded-md bg-slate-950 p-3">
          {!selectedUser && <p className="text-sm text-slate-300">Select a user to manage profile, scores, and subscription.</p>}
          {selectedUser && (
            <>
              <input
                className="w-full rounded-md bg-slate-900 p-2 text-sm"
                value={selectedUser.name}
                onChange={(e) => setSelectedUser({ ...selectedUser, name: e.target.value })}
              />
              <input
                className="w-full rounded-md bg-slate-900 p-2 text-sm"
                value={selectedUser.email}
                onChange={(e) => setSelectedUser({ ...selectedUser, email: e.target.value })}
              />
              <select
                className="w-full rounded-md bg-slate-900 p-2 text-sm"
                value={selectedUser.role}
                onChange={(e) => setSelectedUser({ ...selectedUser, role: e.target.value as ManagedUser["role"] })}
              >
                <option value="SUBSCRIBER">SUBSCRIBER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
              <label className="flex items-center gap-2 text-sm text-slate-300">
                <input
                  type="checkbox"
                  checked={selectedUser.active}
                  onChange={(e) => setSelectedUser({ ...selectedUser, active: e.target.checked })}
                />
                Active account
              </label>
              <button className="rounded-md bg-cyan-600 px-3 py-2 text-sm" onClick={() => void saveUser()}>
                Save User
              </button>

              <p className="text-sm text-slate-300">Subscription status: {subscriptionStatus}</p>
              <div className="flex gap-2">
                <button className="rounded-md bg-rose-700 px-3 py-2 text-sm" onClick={() => void manageSubscription("cancel")}>
                  Cancel Subscription
                </button>
                <button className="rounded-md bg-emerald-700 px-3 py-2 text-sm" onClick={() => void manageSubscription("reactivate")}>
                  Reactivate
                </button>
              </div>

              <p className="pt-2 text-sm font-medium text-slate-100">Latest 5 Scores</p>
              <div className="space-y-2">
                {scores.map((score) => (
                  <div key={score.id} className="rounded-md bg-slate-900 p-2">
                    <div className="grid gap-2 sm:grid-cols-[120px_140px_auto]">
                      <input
                        type="number"
                        min={1}
                        max={45}
                        className="rounded-md bg-slate-800 p-2 text-sm"
                        value={scoreEdits[score.id]?.value ?? score.value}
                        onChange={(e) =>
                          setScoreEdits((prev) => ({
                            ...prev,
                            [score.id]: { value: Number(e.target.value), date: prev[score.id]?.date ?? score.date }
                          }))
                        }
                      />
                      <input
                        type="date"
                        className="rounded-md bg-slate-800 p-2 text-sm"
                        value={scoreEdits[score.id]?.date ?? score.date}
                        onChange={(e) =>
                          setScoreEdits((prev) => ({
                            ...prev,
                            [score.id]: { value: prev[score.id]?.value ?? score.value, date: e.target.value }
                          }))
                        }
                      />
                      <div className="flex gap-2">
                        <button
                          className="rounded-md bg-indigo-700 px-2 py-1 text-xs"
                          onClick={() => {
                            const nextValue = scoreEdits[score.id]?.value ?? score.value;
                            const nextDate = scoreEdits[score.id]?.date ?? score.date;
                            void updateScore(score.id, nextValue, nextDate);
                          }}
                        >
                          Update
                        </button>
                        <button className="rounded-md bg-rose-700 px-2 py-1 text-xs" onClick={() => void deleteScore(score.id)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {scores.length === 0 && <p className="text-sm text-slate-300">No scores recorded.</p>}
              </div>
            </>
          )}
        </div>
      </div>
      {message && <p className="mt-3 text-sm text-slate-300">{message}</p>}
    </SectionCard>
  );
}
