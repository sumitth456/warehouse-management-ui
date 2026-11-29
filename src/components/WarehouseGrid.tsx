import { WarehouseLocation } from "../types";

interface Props {
  locations: WarehouseLocation[];
  onSelect: (loc: WarehouseLocation) => void;
}

function cellClasses(loc: WarehouseLocation): string {
  if (loc.is_transfer_point) {
    return "border-amber-400 bg-amber-50 ring-2 ring-amber-300";
  }
  if (loc.status === "occupied") {
    return "border-red-300 bg-red-50";
  }
  return "border-emerald-300 bg-emerald-50";
}

function statusLabel(loc: WarehouseLocation): string {
  if (loc.is_transfer_point) return "Transfer";
  if (loc.status === "occupied") return "Occupied";
  return "Free";
}

export function WarehouseGrid({ locations, onSelect }: Props) {
  const sorted = [...locations].sort((a, b) => a.row - b.row || a.column.localeCompare(b.column));

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
      {sorted.map((loc) => (
        <button
          key={loc.id}
          type="button"
          onClick={() => onSelect(loc)}
          className={`flex min-h-[88px] flex-col items-center justify-center rounded-xl border-2 p-2 text-center transition hover:shadow-md ${cellClasses(loc)}`}
          aria-label={`Location ${loc.code} ${statusLabel(loc)}`}
        >
          <span className="text-lg font-bold text-slate-900">{loc.code}</span>
          <span className="text-xs font-medium text-slate-700">{statusLabel(loc)}</span>
          {loc.pallet_summary ? (
            <span className="mt-1 truncate text-[10px] text-slate-600">
              {loc.pallet_summary.pallet_number}
            </span>
          ) : null}
        </button>
      ))}
    </div>
  );
}