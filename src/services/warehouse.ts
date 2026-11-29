import { Pallet, WarehouseLocation, WarehouseMapResponse } from "../types";
import { api } from "./api";

export async function fetchWarehouseMap(): Promise<WarehouseMapResponse> {
  const { data } = await api.get<WarehouseMapResponse>("/api/warehouse/map/");
  return data;
}

export async function fetchLocation(id: number): Promise<WarehouseLocation> {
  const { data } = await api.get<WarehouseLocation>(`/api/warehouse/locations/${id}/`);
  return data;
}

export async function fetchPallet(id: number): Promise<Pallet> {
  const { data } = await api.get<Pallet>(`/api/pallets/${id}/`);
  return data;
}

export interface LoadPalletPayload {
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: number;
  destination_location: string;
}

export async function loadPallet(payload: LoadPalletPayload): Promise<Pallet> {
  const { data } = await api.post<Pallet>("/api/pallets/load/", payload);
  return data;
}

export async function unloadPallet(palletId: number): Promise<Pallet> {
  const { data } = await api.post<Pallet>("/api/pallets/unload/", { pallet_id: palletId });
  return data;
}