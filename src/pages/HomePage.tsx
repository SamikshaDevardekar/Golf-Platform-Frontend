import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { SectionCard } from "../components/SectionCard";
import { api } from "../lib/api";
import type { Charity } from "../types";

export function HomePage() {
  const [charities, setCharities] = useState<Charity[]>([]);

  useEffect(() => {
    void api.getCharities(undefined, { featured: true }).then(setCharities).catch(() => undefined);
  }, []);

  return (
    <div className="space-y-6">
      <SectionCard
        title="Play Better. Win Monthly. Give Back."
        description="Track your latest stableford scores, join monthly prize draws, and support meaningful charities."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-slate-950 p-4">
            <h3 className="mb-2 font-semibold text-white">Subscription Plans</h3>
            <p className="text-sm text-slate-300">Monthly and yearly options with contribution tracking.</p>
          </div>
          <div className="rounded-xl bg-slate-950 p-4">
            <h3 className="mb-2 font-semibold text-white">Custom Draw Engine</h3>
            <p className="text-sm text-slate-300">Random and algorithmic draw modes with jackpot rollover.</p>
          </div>
          <div className="rounded-xl bg-slate-950 p-4">
            <h3 className="mb-2 font-semibold text-white">Charity First</h3>
            <p className="text-sm text-slate-300">Choose your charity and control contribution percentage.</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white" to="/auth/register">
            Start Subscription
          </Link>
          <Link className="rounded-md bg-slate-700 px-4 py-2 text-sm font-medium text-white" to="/subscriber/overview">
            Explore Dashboard
          </Link>
        </div>
      </SectionCard>
      <SectionCard
        title="Why this platform feels different"
        description="Built to be modern, emotional, and impact-first instead of traditional golf visuals."
      >
        <p className="text-sm text-slate-300">
          Clean UI, responsive mobile-first layouts, and focused experiences for public visitors, subscribers,
          and administrators.
        </p>
      </SectionCard>
      <SectionCard title="Featured Charities" description="Explore causes supported by your subscription contributions.">
        <div className="grid gap-3 sm:grid-cols-2">
          {charities.slice(0, 4).map((charity) => (
            <div key={charity.id} className="rounded-xl bg-slate-950 p-4">
              <h3 className="font-semibold text-white">{charity.name}</h3>
              <p className="mt-1 text-sm text-slate-300">{charity.description || "More details coming soon."}</p>
              {charity.upcomingEvents && <p className="mt-1 text-xs text-cyan-300">Upcoming: {charity.upcomingEvents}</p>}
            </div>
          ))}
          {charities.length === 0 && <p className="text-sm text-slate-300">No charities published yet.</p>}
        </div>
      </SectionCard>
    </div>
  );
}
