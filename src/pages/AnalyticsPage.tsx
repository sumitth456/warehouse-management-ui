import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { StatCard } from "../components/StatCard";
import { fetchDashboardSummary, fetchHistory } from "../services/dashboard";
import { DashboardSummary, HistoryPoint } from "../types";

export function AnalyticsPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [note, setNote] = useState("");

  useEffect(() => {
    fetchDashboardSummary().then(setSummary).catch(() => setSummary(null));
    fetchHistory()
      .then((r) => {
        setHistory(r.history);
        setNote(r.note);
      })
      .catch(() => setHistory([]));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Auditor Analytics</h1>
        <p className="text-slate-600">Inspection metrics and synthetic 7-day occupancy trend</p>
      </div>
      {summary ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Capacity" value={summary.total_storage_locations} />
          <StatCard label="Occupied" value={summary.occupied_locations} />
          <StatCard label="Free" value={summary.available_locations} />
          <StatCard label="Occupancy %" value={summary.occupancy_percentage} />
          <StatCard label="Active pallets" value={summary.total_active_pallets} />
          <StatCard label="Load ops" value={summary.total_load_operations} />
          <StatCard label="Unload ops" value={summary.total_unload_operations} />
        </div>
      ) : null}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-2 text-sm font-semibold text-slate-900">7-day occupancy (synthetic EOD)</h2>
        {note ? <p className="mb-4 text-xs text-slate-500">{note}</p> : null}
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="occupied" stroke="#dc2626" name="Occupied" />
              <Line type="monotone" dataKey="free" stroke="#059669" name="Free" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}