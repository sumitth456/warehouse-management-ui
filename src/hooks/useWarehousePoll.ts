import { useCallback, useEffect, useState } from "react";
import { fetchWarehouseMap } from "../services/warehouse";
import { WarehouseMapResponse } from "../types";

const POLL_MS = 4000;

export function useWarehousePoll(enabled = true) {
  const [data, setData] = useState<WarehouseMapResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const map = await fetchWarehouseMap();
      setData(map);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load warehouse map");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    refresh();
    const id = setInterval(refresh, POLL_MS);
    return () => clearInterval(id);
  }, [enabled, refresh]);

  return { data, error, loading, refresh };
}