import { useEffect, useState } from "react";
import { SectionCard } from "../../components/SectionCard";
import { api } from "../../lib/api";
import type { Charity } from "../../types";

type Props = {
  token: string;
};

export function AdminCharitiesPage({ token }: Props) {
  const [charities, setCharities] = useState<Charity[]>([]);
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [upcomingEvents, setUpcomingEvents] = useState("");
  const [featured, setFeatured] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    void api.getCharities(token).then(setCharities).catch((e: Error) => setMessage(e.message));
  }, [token]);

  async function addCharity() {
    if (!name.trim()) {
      setMessage("Charity name is required.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      await api.createCharity(token, {
        name: name.trim(),
        description: description.trim() || undefined,
        imageUrl: imageUrl.trim() || undefined,
        upcomingEvents: upcomingEvents.trim() || undefined,
        featured
      });
      const refreshed = await api.getCharities(token);
      setCharities(refreshed);
      setName("");
      setDescription("");
      setImageUrl("");
      setUpcomingEvents("");
      setFeatured(false);
      setMessage("Charity added successfully.");
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function startEdit(charity: Charity) {
    setEditingId(charity.id);
    setName(charity.name);
    setDescription(charity.description ?? "");
    setImageUrl(charity.imageUrl ?? "");
    setUpcomingEvents(charity.upcomingEvents ?? "");
    setFeatured(Boolean(charity.featured));
  }

  async function saveEdit() {
    if (editingId == null) return;
    try {
      setLoading(true);
      await api.updateCharity(token, editingId, {
        name: name.trim(),
        description: description.trim() || undefined,
        imageUrl: imageUrl.trim() || undefined,
        upcomingEvents: upcomingEvents.trim() || undefined,
        featured
      });
      setCharities(await api.getCharities(token));
      setEditingId(null);
      setName("");
      setDescription("");
      setImageUrl("");
      setUpcomingEvents("");
      setFeatured(false);
      setMessage("Charity updated successfully.");
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function removeCharity(charityId: number) {
    try {
      setLoading(true);
      await api.deleteCharity(token, charityId);
      setCharities(await api.getCharities(token));
      setMessage("Charity deleted successfully.");
      if (editingId === charityId) {
        setEditingId(null);
      }
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const filtered = charities.filter((charity) =>
    charity.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SectionCard title="Charity Directory" description="Search listed charities and review spotlight candidates.">
      <div className="mb-4 grid gap-2 rounded-md bg-slate-950 p-3">
        <p className="text-sm font-medium text-slate-100">{editingId ? "Edit Charity" : "Add Charity"}</p>
        <input
          className="w-full rounded-md bg-slate-900 p-2 text-sm"
          placeholder="Charity name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="w-full rounded-md bg-slate-900 p-2 text-sm"
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <input
          className="w-full rounded-md bg-slate-900 p-2 text-sm"
          placeholder="Image URL (optional)"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />
        <input
          className="w-full rounded-md bg-slate-900 p-2 text-sm"
          placeholder="Upcoming events (optional)"
          value={upcomingEvents}
          onChange={(e) => setUpcomingEvents(e.target.value)}
        />
        <label className="flex items-center gap-2 text-sm text-slate-300">
          <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
          Mark as featured
        </label>
        <button
          disabled={loading}
          className="w-fit rounded-md bg-cyan-600 px-3 py-2 text-sm text-white disabled:opacity-60"
          onClick={() => void (editingId ? saveEdit() : addCharity())}
        >
          {editingId ? "Save Changes" : "Add Charity"}
        </button>
        {editingId && (
          <button
            className="w-fit rounded-md bg-slate-700 px-3 py-2 text-sm text-white"
            onClick={() => {
              setEditingId(null);
              setName("");
              setDescription("");
              setImageUrl("");
              setUpcomingEvents("");
              setFeatured(false);
            }}
          >
            Cancel Edit
          </button>
        )}
      </div>
      <input
        className="mb-3 w-full rounded-md bg-slate-950 p-2 text-sm"
        placeholder="Search charities..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {message && <p className="mb-3 text-sm text-slate-300">{message}</p>}
      <div className="grid gap-2">
        {filtered.map((charity) => (
          <div key={charity.id} className="rounded-md bg-slate-950 p-3 text-sm">
            <div className="font-medium text-slate-100">{charity.name}</div>
            <p className="text-slate-300">{charity.description || "No description yet."}</p>
            {charity.upcomingEvents && <p className="text-xs text-cyan-300">Upcoming: {charity.upcomingEvents}</p>}
            <div className="mt-2 flex gap-2">
              <button className="rounded-md bg-slate-700 px-2 py-1 text-xs" onClick={() => startEdit(charity)}>
                Edit
              </button>
              <button className="rounded-md bg-rose-700 px-2 py-1 text-xs" onClick={() => void removeCharity(charity.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p className="text-sm text-slate-300">No charities found.</p>}
      </div>
    </SectionCard>
  );
}
