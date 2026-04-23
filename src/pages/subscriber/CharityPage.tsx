import { useEffect, useState } from "react";
import { SectionCard } from "../../components/SectionCard";
import { api } from "../../lib/api";
import type { Charity } from "../../types";

type Props = { token: string };

export function CharityPage({ token }: Props) {
  const [charities, setCharities] = useState<Charity[]>([]);
  const [selectedId, setSelectedId] = useState<number | "">("");
  const [percentage, setPercentage] = useState(10);
  const [search, setSearch] = useState("");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [donationAmount, setDonationAmount] = useState(10);
  const [donationNote, setDonationNote] = useState("");
  const [selectedSummary, setSelectedSummary] = useState<{ charityName: string; percentage: string } | null>(null);
  const [message, setMessage] = useState("");

  async function loadCharities() {
    try {
      const [items, preference] = await Promise.all([
        api.getCharities(token, { search, featured: featuredOnly }),
        api.getCharityPreference(token)
      ]);
      setCharities(items);
      setSelectedSummary(preference ? { charityName: preference.charityName, percentage: preference.percentage } : null);
    } catch (e) {
      setMessage((e as Error).message);
    }
  }

  useEffect(() => {
    void loadCharities();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, search, featuredOnly]);

  async function save() {
    if (selectedId === "") return;
    try {
      await api.selectCharity(token, Number(selectedId), percentage);
      await loadCharities();
      setMessage("Charity preference saved.");
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  async function donate() {
    if (selectedId === "") return;
    try {
      await api.donateToCharity(token, Number(selectedId), donationAmount, donationNote || undefined);
      setDonationNote("");
      setMessage("Independent donation recorded successfully.");
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  return (
    <SectionCard title="Charity Selection" description="Choose your charity and set donation percentage (min 10%).">
      <div className="mb-3 grid gap-2 sm:grid-cols-3">
        <input
          className="rounded-md bg-slate-950 p-2 text-sm"
          placeholder="Search charities"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <label className="flex items-center gap-2 text-sm text-slate-300">
          <input type="checkbox" checked={featuredOnly} onChange={(e) => setFeaturedOnly(e.target.checked)} />
          Featured only
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <select className="rounded-md bg-slate-950 p-2 text-sm" value={selectedId} onChange={(e) => setSelectedId(Number(e.target.value))}>
          <option value="">Select charity</option>
          {charities.map((charity) => (
            <option key={charity.id} value={charity.id}>{charity.name}</option>
          ))}
        </select>
        <input type="number" min={10} className="rounded-md bg-slate-950 p-2 text-sm" value={percentage} onChange={(e) => setPercentage(Number(e.target.value))} />
        <button className="rounded-md bg-cyan-600 px-3 py-2 text-sm" onClick={() => void save()}>Save Preference</button>
      </div>
      {selectedSummary && (
        <p className="mt-3 text-sm text-emerald-300">
          Current selection: {selectedSummary.charityName} ({selectedSummary.percentage}%)
        </p>
      )}
      <div className="mt-4 grid gap-3 rounded-md bg-slate-900 p-3 sm:grid-cols-4">
        <p className="text-sm text-slate-100 sm:col-span-4">Independent Donation (not tied to gameplay)</p>
        <input
          type="number"
          min={1}
          className="rounded-md bg-slate-950 p-2 text-sm"
          value={donationAmount}
          onChange={(e) => setDonationAmount(Number(e.target.value))}
        />
        <input
          className="rounded-md bg-slate-950 p-2 text-sm sm:col-span-2"
          placeholder="Optional note"
          value={donationNote}
          onChange={(e) => setDonationNote(e.target.value)}
        />
        <button className="rounded-md bg-emerald-600 px-3 py-2 text-sm" onClick={() => void donate()}>
          Donate
        </button>
      </div>
      {charities.length === 0 && (
        <p className="mt-3 text-sm text-amber-300">
          No charities available yet. Please contact admin to add charities.
        </p>
      )}
      {charities.length > 0 && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {charities.map((charity) => (
            <div key={charity.id} className="rounded-md bg-slate-950 p-3 text-sm text-slate-300">
              <p className="font-medium text-slate-100">{charity.name}</p>
              {charity.description && <p className="mt-1">{charity.description}</p>}
              {charity.upcomingEvents && <p className="mt-1 text-xs text-cyan-300">Upcoming: {charity.upcomingEvents}</p>}
              {charity.featured && <p className="mt-2 text-xs text-emerald-300">Featured charity</p>}
            </div>
          ))}
        </div>
      )}
      {message && <p className="mt-3 text-sm text-slate-300">{message}</p>}
    </SectionCard>
  );
}
