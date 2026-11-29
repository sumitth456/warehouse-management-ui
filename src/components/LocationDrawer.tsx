import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { fetchPallet, unloadPallet } from "../services/warehouse";
import { Pallet, WarehouseLocation } from "../types";

interface Props {
  location: WarehouseLocation | null;
  onClose: () => void;
  onUpdated: () => void;
}

export function LocationDrawer({ location, onClose, onUpdated }: Props) {
  const { user } = useAuth();
  const canUnload = user?.role === "ADMIN" || user?.role === "TECHNICIAN";
  const [pallet, setPallet] = useState<Pallet | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmUnload, setConfirmUnload] = useState(false);

  useEffect(() => {
    if (!location?.pallet_id) {
      setPallet(null);
      return;
    }
    setLoading(true);
    fetchPallet(location.pallet_id)
      .then(setPallet)
      .catch(() => setError("Could not load pallet details"))
      .finally(() => setLoading(false));
  }, [location?.pallet_id]);

  if (!location) return null;

  const handleUnload = async () => {
    if (!pallet) return;
    setError(null);
    try {
      await unloadPallet(pallet.id);
      setConfirmUnload(false);
      onUpdated();
      onClose();
    } catch (e: unknown) {
      const msg =
        axiosErrorMessage(e) ?? "Unload failed";
      setError(msg);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/30" role="dialog">
      <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <DrawerHeader location={location} />
          <button type="button" onClick={onClose} className="rounded p-1 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        {location.is_transfer_point ? (
          <p className="mt-4 text-sm text-slate-600">
            A1 is the transfer point for inbound/outbound movement. It is not used as persistent
            storage.
          </p>
        ) : location.status === "free" ? (
          <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
            Location {location.code} is available for loading.
          </p>
        ) : loading ? (
          <p className="mt-4 text-sm text-slate-500">Loading pallet…</p>
        ) : pallet ? (
          <PalletDetails pallet={pallet} />
        ) : null}

        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

        {canUnload && pallet && location.status === "occupied" ? (
          <div className="mt-6 border-t border-slate-100 pt-4">
            {!confirmUnload ? (
              <button
                type="button"
                onClick={() => setConfirmUnload(true)}
                className="w-full rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Unload pallet
              </button>
            ) : (
              <div className="space-y-2">
                <p className="text-sm text-slate-700">Confirm unload of {pallet.pallet_number}?</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleUnload}
                    className="flex-1 rounded-lg bg-red-600 py-2 text-sm text-white"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmUnload(false)}
                    className="flex-1 rounded-lg border border-slate-200 py-2 text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function DrawerHeader({ location }: { location: WarehouseLocation }) {
  return (
    <div>
      <h2 className="text-xl font-semibold">Location {location.code}</h2>
      <p className="text-sm text-slate-500">Pallet details & operations</p>
    </div>
  );
}

function PalletDetails({ pallet }: { pallet: Pallet }) {
  return (
    <dl className="mt-4 space-y-2 text-sm">
      <Row label="Pallet #" value={pallet.pallet_number} />
      <Row label="Barcode" value={pallet.barcode} />
      <Row label="Product" value={pallet.product_name} />
      <Row label="Quantity" value={String(pallet.quantity)} />
    </dl>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b border-slate-100 py-2">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-900">{value}</dd>
    </div>
  );
}

function axiosErrorMessage(e: unknown): string | null {
  if (typeof e === "object" && e !== null && "response" in e) {
    const resp = (e as { response?: { data?: { error?: string } } }).response;
    return resp?.data?.error ?? null;
  }
  return null;
}