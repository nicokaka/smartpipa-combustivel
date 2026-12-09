import {
  CreateFuelEntryInput,
  DriverSummary,
  FuelEntry,
  FuelRepository,
  TruckSummary,
} from '../contracts/fuel';
import { getCurrentMonthYear, shiftMonthYear } from '../lib/formatters';

const STORAGE_KEY = 'smartpipa_fuel_sandbox_entries_v1';

const MOCK_TRUCKS: TruckSummary[] = [
  {
    id: 'truck-01',
    number: 1,
    license_plate: 'ABC-1D23',
    capacity_liters: 15000,
    tank_capacity_liters: 275,
    is_active: true,
  },
  {
    id: 'truck-02',
    number: 2,
    license_plate: 'DEF-4E56',
    capacity_liters: 20000,
    tank_capacity_liters: 400,
    is_active: true,
  },
  {
    id: 'truck-03',
    number: 3,
    license_plate: 'GHI-7F89',
    capacity_liters: 10000,
    tank_capacity_liters: 210,
    is_active: true,
  },
];

const MOCK_DRIVERS: DriverSummary[] = [
  { id: 'driver-01', name: 'Carlos Almeida', is_active: true },
  { id: 'driver-02', name: 'Marcos Pereira', is_active: true },
  { id: 'driver-03', name: 'Roberto Souza', is_active: true },
];

function buildInitialMockEntries(): FuelEntry[] {
  const currMonth = getCurrentMonthYear();
  const prevMonth = shiftMonthYear(currMonth, -1);

  return [
    // Mes anterior (referencia de hodometro inicial e historico)
    {
      id: 'fuel-mock-01',
      date: `${prevMonth}-18`,
      month_year: prevMonth,
      truck_id: 'truck-01',
      truck_number: 1,
      driver_id: 'driver-01',
      driver_name: 'Carlos Almeida',
      fuel_type: 'diesel_s10',
      liters: 185,
      price_per_liter_brl: 6.12,
      total_brl: 1132.2,
      odometer_km: 142100,
      full_tank: true,
      station_name: 'Posto Modelo Norte',
      invoice_number: 'NF-10421',
      created_at: `${prevMonth}-18T14:20:00Z`,
    },
    {
      id: 'fuel-mock-02',
      date: `${prevMonth}-24`,
      month_year: prevMonth,
      truck_id: 'truck-02',
      truck_number: 2,
      driver_id: 'driver-02',
      driver_name: 'Marcos Pereira',
      fuel_type: 'diesel_s10',
      liters: 240,
      price_per_liter_brl: 6.15,
      total_brl: 1476.0,
      odometer_km: 98400,
      full_tank: true,
      station_name: 'Auto Posto Rodovia Sul',
      invoice_number: 'NF-10488',
      created_at: `${prevMonth}-24T17:10:00Z`,
    },
    {
      id: 'fuel-mock-03',
      date: `${prevMonth}-27`,
      month_year: prevMonth,
      truck_id: 'truck-03',
      truck_number: 3,
      driver_id: 'driver-03',
      driver_name: 'Roberto Souza',
      fuel_type: 'diesel_s500',
      liters: 140,
      price_per_liter_brl: 5.89,
      total_brl: 824.6,
      odometer_km: 215300,
      full_tank: true,
      station_name: 'Posto Modelo Norte',
      invoice_number: 'NF-10512',
      created_at: `${prevMonth}-27T11:45:00Z`,
    },
    // Mes atual
    {
      id: 'fuel-mock-04',
      date: `${currMonth}-02`,
      month_year: currMonth,
      truck_id: 'truck-01',
      truck_number: 1,
      driver_id: 'driver-01',
      driver_name: 'Carlos Almeida',
      fuel_type: 'diesel_s10',
      liters: 192.5,
      price_per_liter_brl: 6.19,
      total_brl: 1191.58,
      odometer_km: 142755,
      full_tank: true,
      station_name: 'Posto Modelo Norte',
      invoice_number: 'NF-10604',
      notes: 'Abastecimento completo inicio do turno',
      created_at: `${currMonth}-02T08:15:00Z`,
    },
    {
      id: 'fuel-mock-05',
      date: `${currMonth}-03`,
      month_year: currMonth,
      truck_id: 'truck-02',
      truck_number: 2,
      driver_id: 'driver-02',
      driver_name: 'Marcos Pereira',
      fuel_type: 'diesel_s10',
      liters: 230,
      price_per_liter_brl: 6.22,
      total_brl: 1430.6,
      odometer_km: 99120,
      full_tank: true,
      station_name: 'Auto Posto Rodovia Sul',
      invoice_number: 'NF-10618',
      created_at: `${currMonth}-03T16:40:00Z`,
    },
    {
      id: 'fuel-mock-06',
      date: `${currMonth}-04`,
      month_year: currMonth,
      truck_id: 'truck-02',
      truck_number: 2,
      driver_id: 'driver-02',
      driver_name: 'Marcos Pereira',
      fuel_type: 'arla_32',
      liters: 20,
      price_per_liter_brl: 4.5,
      total_brl: 90.0,
      odometer_km: 99120,
      full_tank: false,
      station_name: 'Auto Posto Rodovia Sul',
      notes: 'Reposicao reservatorio Arla 32',
      created_at: `${currMonth}-04T09:05:00Z`,
    },
    {
      id: 'fuel-mock-07',
      date: `${currMonth}-05`,
      month_year: currMonth,
      truck_id: 'truck-03',
      truck_number: 3,
      driver_id: 'driver-03',
      driver_name: 'Roberto Souza',
      fuel_type: 'diesel_s500',
      liters: 148,
      price_per_liter_brl: 5.95,
      total_brl: 880.6,
      odometer_km: 215860,
      full_tank: true,
      station_name: 'Posto Central Express',
      invoice_number: 'NF-10642',
      created_at: `${currMonth}-05T13:30:00Z`,
    },
    {
      id: 'fuel-mock-08',
      date: `${currMonth}-07`,
      month_year: currMonth,
      truck_id: 'truck-01',
      truck_number: 1,
      driver_id: 'driver-01',
      driver_name: 'Carlos Almeida',
      fuel_type: 'diesel_s10',
      liters: 178,
      price_per_liter_brl: 6.18,
      total_brl: 1100.04,
      odometer_km: 143380,
      full_tank: true,
      station_name: 'Posto Modelo Norte',
      invoice_number: 'NF-10679',
      created_at: `${currMonth}-07T18:05:00Z`,
    },
    {
      id: 'fuel-mock-09',
      date: `${currMonth}-08`,
      month_year: currMonth,
      truck_id: 'truck-02',
      truck_number: 2,
      driver_id: 'driver-02',
      driver_name: 'Marcos Pereira',
      fuel_type: 'diesel_s10',
      liters: 215,
      price_per_liter_brl: 6.2,
      total_brl: 1333.0,
      odometer_km: 99795,
      full_tank: true,
      station_name: 'Auto Posto Rodovia Sul',
      invoice_number: 'NF-10695',
      created_at: `${currMonth}-08T17:50:00Z`,
    },
  ];
}

function readStoredEntries(): FuelEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = buildInitialMockEntries();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error('Invalid stored entries');
    }
    return parsed as FuelEntry[];
  } catch {
    const seed = buildInitialMockEntries();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    } catch {
      // ignore storage quota failures
    }
    return seed;
  }
}

function writeStoredEntries(entries: FuelEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // ignore storage quota failures
  }
}

export const fuelMockRepository: FuelRepository = {
  listTrucks() {
    return [...MOCK_TRUCKS];
  },

  listDrivers() {
    return [...MOCK_DRIVERS];
  },

  listEntries() {
    return readStoredEntries();
  },

  createEntry(input: CreateFuelEntryInput): FuelEntry {
    const truck = MOCK_TRUCKS.find((t) => t.id === input.truck_id);
    if (!truck) {
      throw new Error('Caminhão não encontrado no cadastro.');
    }
    const driver = input.driver_id
      ? MOCK_DRIVERS.find((d) => d.id === input.driver_id) || null
      : null;

    const liters = Math.round(Number(input.liters) * 100) / 100;
    const price = Math.round(Number(input.price_per_liter_brl) * 1000) / 1000;
    const totalBrl = Math.round(liters * price * 100) / 100;

    const entry: FuelEntry = {
      id: `fuel-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: input.date,
      month_year: input.date.slice(0, 7),
      truck_id: truck.id,
      truck_number: truck.number,
      driver_id: driver?.id ?? null,
      driver_name: driver?.name ?? null,
      fuel_type: input.fuel_type,
      liters,
      price_per_liter_brl: price,
      total_brl: totalBrl,
      odometer_km: Math.round(Number(input.odometer_km)),
      full_tank: Boolean(input.full_tank),
      station_name: input.station_name?.trim() || undefined,
      invoice_number: input.invoice_number?.trim() || undefined,
      notes: input.notes?.trim() || undefined,
      created_at: new Date().toISOString(),
    };

    const current = readStoredEntries();
    const updated = [entry, ...current];
    writeStoredEntries(updated);
    return entry;
  },

  deleteEntry(entryId: string): void {
    const current = readStoredEntries();
    writeStoredEntries(current.filter((item) => item.id !== entryId));
  },

  resetMocks(): void {
    const seed = buildInitialMockEntries();
    writeStoredEntries(seed);
  },
};
