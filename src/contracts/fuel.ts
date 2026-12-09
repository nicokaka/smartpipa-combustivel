export type FuelType = 'diesel_s10' | 'diesel_s500' | 'arla_32';

export interface TruckSummary {
  id: string;
  number: number;
  license_plate: string;
  capacity_liters: number;
  tank_capacity_liters?: number;
  is_active: boolean;
}

export interface DriverSummary {
  id: string;
  name: string;
  is_active: boolean;
}

export interface FuelEntry {
  id: string;
  /** Data do abastecimento no formato YYYY-MM-DD (America/Sao_Paulo) */
  date: string;
  /** Competencia mensal derivada de date (YYYY-MM) */
  month_year: string;
  truck_id: string;
  truck_number: number;
  driver_id?: string | null;
  driver_name?: string | null;
  fuel_type: FuelType;
  liters: number;
  price_per_liter_brl: number;
  total_brl: number;
  odometer_km: number;
  /** Indica se o tanque foi completado para validar calculo exato de media km/L */
  full_tank: boolean;
  station_name?: string;
  invoice_number?: string;
  notes?: string;
  created_at: string;
}

export interface CreateFuelEntryInput {
  date: string;
  truck_id: string;
  driver_id?: string | null;
  fuel_type: FuelType;
  liters: number;
  price_per_liter_brl: number;
  odometer_km: number;
  full_tank: boolean;
  station_name?: string;
  invoice_number?: string;
  notes?: string;
}

export interface EnrichedFuelEntry extends FuelEntry {
  previous_odometer_km: number | null;
  delta_km: number | null;
  segment_liters: number | null;
  km_per_liter: number | null;
  cost_per_km_brl: number | null;
}

export interface TruckFuelSummary {
  truck_id: string;
  truck_number: number;
  license_plate: string;
  entries_count: number;
  total_liters: number;
  diesel_liters: number;
  total_brl: number;
  avg_price_per_liter_brl: number;
  distance_km: number;
  avg_km_per_liter: number | null;
  cost_per_km_brl: number | null;
}

export interface FuelPeriodMetrics {
  total_brl: number;
  total_liters: number;
  avg_price_per_liter_brl: number;
  fleet_avg_km_per_liter: number | null;
  entries_count: number;
}

/**
 * Formato esperado pelo modulo financeiro principal (SmartPipa Expenses)
 * quando este modulo for integrado ao ambiente de producao.
 */
export interface FuelExpenseSyncPayload {
  date: string;
  month_year: string;
  category: 'fuel';
  description: string;
  value_brl: number;
  truck_id: string;
  truck_number: number;
  source_fuel_entry_id: string;
}

export interface FuelRepository {
  listTrucks(): TruckSummary[];
  listDrivers(): DriverSummary[];
  listEntries(): FuelEntry[];
  createEntry(input: CreateFuelEntryInput): FuelEntry;
  deleteEntry(entryId: string): void;
  resetMocks(): void;
}
