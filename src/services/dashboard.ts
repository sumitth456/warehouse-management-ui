import { DashboardSummary, HistoryPoint, Shuttle } from "../types";
import { api } from "./api";

export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const { data } = await api.get<DashboardSummary>("/api/dashboard/summary/");
  return data;
}

export async function fetchHistory(): Promise<{ history: HistoryPoint[]; note: string }> {
  const { data } = await api.get<{ history: HistoryPoint[]; note: string }>(
    "/api/dashboard/history/"
  );
  return data;
}

export async function fetchShuttles(): Promise<Shuttle[]> {
  const { data } = await api.get<Shuttle[]>("/api/shuttle/");
  return data;
}