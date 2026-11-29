import { useState } from "react";
import { LocationDrawer } from "../components/LocationDrawer";
import { StatCard } from "../components/StatCard";
import { WarehouseGrid } from "../components/WarehouseGrid";
import { useWarehousePoll } from "../hooks/useWarehousePoll";
import { WarehouseLocation } from "../types";

export function WarehouseMapPage() {
  const { data, error, loading, refresh } = useWarehousePoll();
  const [selected, setSelected] = useState<WarehouseLocation | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader />
      {error ? <p className="text-red-600">{error}</p> : null}
      {loading && !data ? <p className="text-slate-500">Loading map…</p> : null}
      {data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total storage" value={data.statistics.total_storage_locations} />
            <StatCard label="Occupied" value={data.statistics.occupied_locations} />
            <StatCard label="Available" value={data.statistics.available_locations} />
            <StatCard label="Occupancy %" value={data.statistics.occupancy_percentage} />
          </div>
          <WarehouseGrid locations={data.locations} onSelect={setSelected} />
          <p className="text-xs text-slate-500">
            Green = free · Red = occupied · Amber = A1 transfer point. Auto-refresh ≤ 5s.
          </p>
        </>
      ) : null}
      <LocationDrawer
        location={selected}
        onClose={() => setSelected(null)}
        onUpdated={refresh}
      />
    </div>
  );
}

function PageHeader() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Warehouse Map</h1>
      <p className="text-slate-600">5×5 grid — columns A–E, rows 1–5</p>
    </div>
  );
}