export type UserRole = "ADMIN" | "AUDITOR" | "TECHNICIAN";

export interface User {
  id: number;
  username: string;
  role: UserRole;
  is_active: boolean;
  date_joined: string;
}

export interface PalletSummary {
  pallet_number: string;
  product_name: string;
  quantity: number;
}

export interface WarehouseLocation {
  id: number;
  code: string;
  row: number;
  column: string;
  is_transfer_point: boolean;
  status: "transfer" | "free" | "occupied";
  pallet_id: number | null;
  pallet_summary: PalletSummary | null;
}

export interface WarehouseMapResponse {
  locations: WarehouseLocation[];
  statistics: {
    total_storage_locations: number;
    occupied_locations: number;
    available_locations: number;
    occupancy_percentage: number;
  };
}

export interface Pallet {
  id: number;
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: number;
  location: number | null;
  location_code: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Shuttle {
  id: number;
  shuttle_id: string;
  name: string;
  status: string;
  battery_percent: number;
}

export interface DashboardSummary {
  total_storage_locations: number;
  occupied_locations: number;
  available_locations: number;
  occupancy_percentage: number;
  total_active_pallets: number;
  total_load_operations: number;
  total_unload_operations: number;
}

export interface HistoryPoint {
  date: string;
  occupied: number;
  free: number;
}