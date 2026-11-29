import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { StatCard } from "../components/StatCard";
import { useWarehousePoll } from "../hooks/useWarehousePoll";
import { fetchShuttles } from "../services/dashboard";
import { Shuttle } from "../types";

export function HomePage() {
  const { data, loading } = useWarehousePoll();
  const [shuttles, setShuttles] = useState<Shuttle[]>([]);

  useEffect(() => {
    fetchShuttles().then(setShuttles).catch(() => setShuttles([]));
  }, []);

  const stats = data?.statistics;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Operations Dashboard</h1>
        <p className="text-slate-600">Live warehouse overview (updates every 4 seconds)</p>
      </div>
      {loading && !stats ? (
        <p className="text-slate-500">Loading statistics…</p>
      ) : stats ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Storage slots" value={stats.total_storage_locations} />
          <StatCard label="Occupied" value={stats.occupied_locations} />
          <StatCard label="Available" value={stats.available_locations} />
          <StatCard label="Occupancy" value={`${stats.occupancy_percentage}%`} />
        </div>
      ) : null}
      <ShuttleSnapshot shuttles={shuttles} />
      <Link
        to="/warehouse"
        className="inline-flex rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
      >
        Open warehouse map
      </Link>
    </div>
  );
}

function ShuttleSnapshot({ shuttles }: { shuttles: Shuttle[] }) {
  const primary = shuttles[0];
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-900">Shuttle status (snapshot)</h2>
      {primary ? (
        <p className="mt-2 text-sm text-slate-600">
          {primary.name}: {primary.status} · Battery {primary.battery_percent}%
        </p>
      ) : (
        <p className="mt-2 text-sm text-slate-500">No shuttle data</p>
      )}
    </section>
  );
}