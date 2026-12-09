import {
  EnrichedFuelEntry,
  FuelEntry,
  FuelExpenseSyncPayload,
  FuelPeriodMetrics,
  TruckFuelSummary,
  TruckSummary,
} from '../../contracts/fuel';

export const FUEL_TYPE_LABELS: Record<FuelEntry['fuel_type'], string> = {
  diesel_s10: 'Diesel S-10',
  diesel_s500: 'Diesel S-500',
  arla_32: 'Arla 32',
};

function isTractionDiesel(fuelType: FuelEntry['fuel_type']): boolean {
  return fuelType === 'diesel_s10' || fuelType === 'diesel_s500';
}

function compareEntriesChronologically(a: FuelEntry, b: FuelEntry): number {
  if (a.date !== b.date) return a.date.localeCompare(b.date);
  if (a.odometer_km !== b.odometer_km) return a.odometer_km - b.odometer_km;
  return a.created_at.localeCompare(b.created_at);
}

/**
 * Enriquece cada abastecimento com o hodometro anterior do mesmo caminhao,
 * distancia percorrida (delta_km), media km/L e custo por km rodado.
 *
 * Regra atual:
 * - Arla 32 entra no custo total do caminhao, mas nao entra no calculo de km/L.
 * - O calculo de km/L considera a diferenca de hodometro entre o abastecimento
 *   anterior de diesel e o atual quando o tanque atual foi completado.
 */
export function enrichEntriesWithEfficiency(allEntries: FuelEntry[]): EnrichedFuelEntry[] {
  const byTruck = new Map<string, FuelEntry[]>();
  for (const entry of allEntries) {
    const bucket = byTruck.get(entry.truck_id) || [];
    bucket.push(entry);
    byTruck.set(entry.truck_id, bucket);
  }

  const enrichedMap = new Map<string, EnrichedFuelEntry>();

  for (const entries of byTruck.values()) {
    const sorted = [...entries].sort(compareEntriesChronologically);
    let lastDieselOdometer: number | null = null;
    let pendingPartialLiters = 0;
    let pendingPartialCost = 0;
    let baseFullTankOdometer: number | null = null;

    for (const entry of sorted) {
      if (!isTractionDiesel(entry.fuel_type)) {
        enrichedMap.set(entry.id, {
          ...entry,
          previous_odometer_km: null,
          delta_km: null,
          segment_liters: null,
          km_per_liter: null,
          cost_per_km_brl: null,
        });
        continue;
      }

      const prevOdo = baseFullTankOdometer ?? lastDieselOdometer;
      const hasValidDelta =
        prevOdo !== null &&
        Number.isFinite(entry.odometer_km) &&
        entry.odometer_km > prevOdo;
      const deltaKm = hasValidDelta ? entry.odometer_km - prevOdo : null;

      let segmentLiters: number | null = null;
      let kmPerLiter: number | null = null;
      let costPerKm: number | null = null;

      if (entry.full_tank) {
        const usedLiters = pendingPartialLiters + entry.liters;
        const usedCost = pendingPartialCost + entry.total_brl;
        if (deltaKm !== null && usedLiters > 0) {
          segmentLiters = Math.round(usedLiters * 100) / 100;
          kmPerLiter = Math.round((deltaKm / usedLiters) * 100) / 100;
          costPerKm = Math.round((usedCost / deltaKm) * 100) / 100;
        }
        baseFullTankOdometer = entry.odometer_km;
        pendingPartialLiters = 0;
        pendingPartialCost = 0;
      } else {
        // Tanque parcial: acumula litros e custo ate o proximo tanque cheio
        if (baseFullTankOdometer === null) {
          baseFullTankOdometer = entry.odometer_km;
        } else {
          pendingPartialLiters += entry.liters;
          pendingPartialCost += entry.total_brl;
        }
      }

      lastDieselOdometer = entry.odometer_km;

      enrichedMap.set(entry.id, {
        ...entry,
        previous_odometer_km: prevOdo,
        delta_km: deltaKm,
        segment_liters: segmentLiters,
        km_per_liter: kmPerLiter,
        cost_per_km_brl: costPerKm,
      });
    }
  }

  return [...allEntries]
    .map((e) => enrichedMap.get(e.id)!)
    .sort((a, b) => compareEntriesChronologically(b, a));
}

export function calculateTruckSummaries(
  trucks: TruckSummary[],
  enrichedEntriesInPeriod: EnrichedFuelEntry[],
): TruckFuelSummary[] {
  return trucks
    .filter((t) => t.is_active)
    .sort((a, b) => a.number - b.number)
    .map((truck) => {
      const items = enrichedEntriesInPeriod.filter((e) => e.truck_id === truck.id);
      const totalLiters = items.reduce((sum, e) => sum + e.liters, 0);
      const dieselItems = items.filter((e) => isTractionDiesel(e.fuel_type));
      const dieselLiters = dieselItems.reduce((sum, e) => sum + e.liters, 0);
      const totalBrl = items.reduce((sum, e) => sum + e.total_brl, 0);
      const avgPricePerLiter = totalLiters > 0 ? totalBrl / totalLiters : 0;

      const measuredSegments = dieselItems.filter(
        (e) => e.delta_km !== null && e.delta_km > 0 && e.segment_liters !== null && e.segment_liters > 0,
      );
      const distanceKm = measuredSegments.reduce((sum, e) => sum + (e.delta_km || 0), 0);
      const segmentLiters = measuredSegments.reduce((sum, e) => sum + (e.segment_liters || 0), 0);
      const segmentCost = measuredSegments.reduce(
        (sum, e) => sum + (e.cost_per_km_brl !== null && e.delta_km ? e.cost_per_km_brl * e.delta_km : e.total_brl),
        0,
      );

      const avgKmPerLiter =
        distanceKm > 0 && segmentLiters > 0
          ? Math.round((distanceKm / segmentLiters) * 100) / 100
          : null;
      const costPerKmBrl =
        distanceKm > 0 && segmentCost > 0
          ? Math.round((segmentCost / distanceKm) * 100) / 100
          : null;

      return {
        truck_id: truck.id,
        truck_number: truck.number,
        license_plate: truck.license_plate,
        entries_count: items.length,
        total_liters: Math.round(totalLiters * 100) / 100,
        diesel_liters: Math.round(dieselLiters * 100) / 100,
        total_brl: Math.round(totalBrl * 100) / 100,
        avg_price_per_liter_brl: Math.round(avgPricePerLiter * 100) / 100,
        distance_km: Math.round(distanceKm),
        avg_km_per_liter: avgKmPerLiter,
        cost_per_km_brl: costPerKmBrl,
      };
    });
}

export function calculatePeriodMetrics(
  enrichedEntriesInPeriod: EnrichedFuelEntry[],
): FuelPeriodMetrics {
  const totalBrl = enrichedEntriesInPeriod.reduce((sum, e) => sum + e.total_brl, 0);
  const totalLiters = enrichedEntriesInPeriod.reduce((sum, e) => sum + e.liters, 0);
  const dieselItems = enrichedEntriesInPeriod.filter((e) => isTractionDiesel(e.fuel_type));
  const dieselCost = dieselItems.reduce((sum, e) => sum + e.total_brl, 0);
  const dieselLiters = dieselItems.reduce((sum, e) => sum + e.liters, 0);

  const measuredSegments = dieselItems.filter(
    (e) => e.delta_km !== null && e.delta_km > 0 && e.segment_liters !== null && e.segment_liters > 0,
  );
  const totalMeasuredKm = measuredSegments.reduce((sum, e) => sum + (e.delta_km || 0), 0);
  const totalMeasuredLiters = measuredSegments.reduce((sum, e) => sum + (e.segment_liters || 0), 0);

  return {
    total_brl: Math.round(totalBrl * 100) / 100,
    total_liters: Math.round(totalLiters * 100) / 100,
    avg_price_per_liter_brl:
      dieselLiters > 0 ? Math.round((dieselCost / dieselLiters) * 100) / 100 : 0,
    fleet_avg_km_per_liter:
      totalMeasuredKm > 0 && totalMeasuredLiters > 0
        ? Math.round((totalMeasuredKm / totalMeasuredLiters) * 100) / 100
        : null,
    entries_count: enrichedEntriesInPeriod.length,
  };
}

export function toFinancialExpensePayload(entry: FuelEntry): FuelExpenseSyncPayload {
  const label = FUEL_TYPE_LABELS[entry.fuel_type];
  const stationSuffix = entry.station_name ? ` - ${entry.station_name}` : '';
  return {
    date: entry.date,
    month_year: entry.month_year,
    category: 'fuel',
    description: `${label} (${entry.liters} L) - Caminhão ${String(entry.truck_number).padStart(2, '0')}${stationSuffix}`,
    value_brl: entry.total_brl,
    truck_id: entry.truck_id,
    truck_number: entry.truck_number,
    source_fuel_entry_id: entry.id,
  };
}
