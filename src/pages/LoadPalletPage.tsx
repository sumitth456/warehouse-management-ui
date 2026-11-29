import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { fetchWarehouseMap, loadPallet } from "../services/warehouse";

const schema = z.object({
  pallet_number: z.string().min(1, "Required"),
  barcode: z.string().min(1, "Required"),
  product_name: z.string().min(1, "Required"),
  quantity: z.coerce.number().int().positive("Must be a positive integer"),
  destination_location: z.string().min(2, "Select a location"),
});

type FormValues = z.infer<typeof schema>;

export function LoadPalletPage() {
  const [freeLocations, setFreeLocations] = useState<string[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const refreshLocations = async () => {
    const map = await fetchWarehouseMap();
    const free = map.locations
      .filter((l) => !l.is_transfer_point && l.status === "free")
      .map((l) => l.code)
      .sort();
    setFreeLocations(free);
  };

  useEffect(() => {
    refreshLocations().catch(() => setFreeLocations([]));
  }, []);

  const locationOptions = useMemo(() => freeLocations, [freeLocations]);

  const onSubmit = async (values: FormValues) => {
    setApiError(null);
    setSuccess(null);
    try {
      const pallet = await loadPallet(values);
      setSuccess(`Loaded ${pallet.pallet_number} at ${pallet.location_code}`);
      reset();
      await refreshLocations();
    } catch (e: unknown) {
      const msg =
        (e as { response?: { data?: { error?: string } } }).response?.data?.error ??
        "Load failed";
      setApiError(msg);
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Load Pallet</h1>
        <p className="text-slate-600">Assign inventory to an available storage slot</p>
      </div>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <Field label="Pallet number" error={errors.pallet_number?.message}>
          <input className="input" {...register("pallet_number")} />
        </Field>
        <Field label="Barcode" error={errors.barcode?.message}>
          <input className="input" {...register("barcode")} />
        </Field>
        <Field label="Product name" error={errors.product_name?.message}>
          <input className="input" {...register("product_name")} />
        </Field>
        <Field label="Quantity" error={errors.quantity?.message}>
          <input type="number" className="input" {...register("quantity")} />
        </Field>
        <Field label="Destination" error={errors.destination_location?.message}>
          <select className="input" {...register("destination_location")} defaultValue="">
            <option value="" disabled>
              Select free location
            </option>
            {locationOptions.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </Field>
        {apiError ? <p className="text-sm text-red-600">{apiError}</p> : null}
        {success ? <p className="text-sm text-emerald-700">{success}</p> : null}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-brand-600 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {isSubmitting ? "Loading…" : "Load pallet"}
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <div className="mt-1">{children}</div>
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
    </label>
  );
}