import { useEffect, useState } from "react";
import { fetchShuttles } from "../services/dashboard";
import { Shuttle } from "../types";

export function ShuttlePage() {
  const [shuttles, setShuttles] = useState<Shuttle[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchShuttles()
      .then(setShuttles)
      .catch(() => setError("Failed to load shuttle data"));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Shuttle Status</h1>
      {error ? <p className="text-red-600">{error}</p> : null}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {shuttles.map((s) => (
          <article
            key={s.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-xs uppercase text-slate-500">{s.shuttle_id}</p>
            <h2 className="text-lg font-semibold text-slate-900">{s.name}</h2>
            <p className="mt-2 text-sm text-slate-600">Status: {s.status}</p>
            <div className="mt-3">
              <div className="mb-1 flex justify-between text-xs text-slate-500">
                <span>Battery</span>
                <span>{s.battery_percent}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-brand-600"
                  style={{ width: `${s.battery_percent}%` }}
                />
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}