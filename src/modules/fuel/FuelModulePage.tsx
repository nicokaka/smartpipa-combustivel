import React, { useMemo, useState } from 'react';
import {
  CreateFuelEntryInput,
  FuelEntry,
  FuelRepository,
  FuelType,
} from '../../contracts/fuel';
import { KpiCard } from '../../components/KpiCard';
import {
  formatCurrency,
  formatDateBr,
  formatMonthLabel,
  formatNumber,
  getCurrentMonthYear,
  getTodayYmd,
  shiftMonthYear,
} from '../../lib/formatters';
import {
  calculatePeriodMetrics,
  calculateTruckSummaries,
  enrichEntriesWithEfficiency,
  FUEL_TYPE_LABELS,
} from './calculations';

interface FuelModulePageProps {
  repository: FuelRepository;
}

export const FuelModulePage: React.FC<FuelModulePageProps> = ({ repository }) => {
  const trucks = useMemo(() => repository.listTrucks(), [repository]);
  const drivers = useMemo(() => repository.listDrivers(), [repository]);

  const [entries, setEntries] = useState<FuelEntry[]>(() => repository.listEntries());
  const [selectedMonth, setSelectedMonth] = useState<string>(() => getCurrentMonthYear());
  const [selectedTruckId, setSelectedTruckId] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Form state
  const [formDate, setFormDate] = useState<string>(() => getTodayYmd());
  const [formTruckId, setFormTruckId] = useState<string>(() => trucks[0]?.id || '');
  const [formDriverId, setFormDriverId] = useState<string>(() => drivers[0]?.id || '');
  const [formFuelType, setFormFuelType] = useState<FuelType>('diesel_s10');
  const [formLiters, setFormLiters] = useState<string>('180');
  const [formPricePerLiter, setFormPricePerLiter] = useState<string>('6.19');
  const [formOdometer, setFormOdometer] = useState<string>('');
  const [formFullTank, setFormFullTank] = useState<boolean>(true);
  const [formStation, setFormStation] = useState<string>('');
  const [formInvoice, setFormInvoice] = useState<string>('');
  const [formNotes, setFormNotes] = useState<string>('');

  const enrichedAll = useMemo(() => enrichEntriesWithEfficiency(entries), [entries]);

  const periodEntries = useMemo(() => {
    return enrichedAll.filter((entry) => {
      if (entry.month_year !== selectedMonth) return false;
      if (selectedTruckId !== 'all' && entry.truck_id !== selectedTruckId) return false;
      return true;
    });
  }, [enrichedAll, selectedMonth, selectedTruckId]);

  const truckSummaries = useMemo(() => {
    const visibleTrucks =
      selectedTruckId === 'all'
        ? trucks
        : trucks.filter((t) => t.id === selectedTruckId);
    return calculateTruckSummaries(visibleTrucks, periodEntries);
  }, [trucks, periodEntries, selectedTruckId]);

  const metrics = useMemo(() => calculatePeriodMetrics(periodEntries), [periodEntries]);

  const lastOdometerForFormTruck = useMemo(() => {
    const matches = entries
      .filter((e) => e.truck_id === formTruckId && e.fuel_type !== 'arla_32')
      .sort((a, b) => b.odometer_km - a.odometer_km);
    return matches[0]?.odometer_km ?? null;
  }, [entries, formTruckId]);

  const estimatedTotalBrl = useMemo(() => {
    const liters = parseFloat(formLiters.replace(',', '.'));
    const price = parseFloat(formPricePerLiter.replace(',', '.'));
    if (!Number.isFinite(liters) || !Number.isFinite(price) || liters <= 0 || price <= 0) {
      return 0;
    }
    return Math.round(liters * price * 100) / 100;
  }, [formLiters, formPricePerLiter]);

  const openNewEntryModal = () => {
    const defaultTruckId =
      selectedTruckId !== 'all' ? selectedTruckId : trucks[0]?.id || '';
    const lastOdo = entries
      .filter((e) => e.truck_id === defaultTruckId && e.fuel_type !== 'arla_32')
      .sort((a, b) => b.odometer_km - a.odometer_km)[0]?.odometer_km;

    setFormTruckId(defaultTruckId);
    setFormDate(getTodayYmd());
    setFormDriverId(drivers[0]?.id || '');
    setFormFuelType('diesel_s10');
    setFormLiters('180');
    setFormPricePerLiter('6.19');
    setFormOdometer(lastOdo ? String(lastOdo + 520) : '');
    setFormFullTank(true);
    setFormStation('');
    setFormInvoice('');
    setFormNotes('');
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSubmitEntry = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const liters = parseFloat(formLiters.replace(',', '.'));
    const price = parseFloat(formPricePerLiter.replace(',', '.'));
    const odometer = parseInt(formOdometer.replace(/\D/g, ''), 10);

    if (!formDate) {
      setFormError('Informe a data do abastecimento.');
      return;
    }
    if (!formTruckId) {
      setFormError('Selecione o caminhão.');
      return;
    }
    if (!Number.isFinite(liters) || liters <= 0) {
      setFormError('Informe a quantidade de litros maior que zero.');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setFormError('Informe o preço por litro válido.');
      return;
    }
    if (!Number.isFinite(odometer) || odometer <= 0) {
      setFormError('Informe o hodômetro (km) atual.');
      return;
    }

    const input: CreateFuelEntryInput = {
      date: formDate,
      truck_id: formTruckId,
      driver_id: formDriverId || null,
      fuel_type: formFuelType,
      liters,
      price_per_liter_brl: price,
      odometer_km: odometer,
      full_tank: formFullTank,
      station_name: formStation,
      invoice_number: formInvoice,
      notes: formNotes,
    };

    const created = repository.createEntry(input);
    setEntries(repository.listEntries());
    setSelectedMonth(created.month_year);
    setIsModalOpen(false);
  };

  const handleDeleteEntry = (entryId: string) => {
    const confirmed = window.confirm('Remover este abastecimento do histórico local?');
    if (!confirmed) return;
    repository.deleteEntry(entryId);
    setEntries(repository.listEntries());
  };

  const handleResetMocks = () => {
    repository.resetMocks();
    setEntries(repository.listEntries());
    setSelectedMonth(getCurrentMonthYear());
    setSelectedTruckId('all');
  };

  return (
    <div className="space-y-6">
      {/* Top Filter & Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Month Switcher */}
          <div className="inline-flex items-center gap-1 bg-surface-container-lowest border border-outline-variant/70 dark:border-slate-800 rounded-xl p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setSelectedMonth((m) => shiftMonthYear(m, -1))}
              className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-surface-container text-on-surface-variant transition-colors"
              aria-label="Mês anterior"
            >
              <span className="material-symbols-outlined" aria-hidden="true">chevron_left</span>
            </button>
            <span className="px-3 text-sm font-bold text-on-surface min-w-[140px] text-center">
              {formatMonthLabel(selectedMonth)}
            </span>
            <button
              type="button"
              onClick={() => setSelectedMonth((m) => shiftMonthYear(m, 1))}
              className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-surface-container text-on-surface-variant transition-colors"
              aria-label="Próximo mês"
            >
              <span className="material-symbols-outlined" aria-hidden="true">chevron_right</span>
            </button>
          </div>

          {/* Truck Filter */}
          <select
            aria-label="Filtrar por caminhão"
            value={selectedTruckId}
            onChange={(e) => setSelectedTruckId(e.target.value)}
            className="min-h-[42px] px-3.5 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/70 dark:border-slate-800 text-sm font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="all">Toda a Frota ({trucks.length} caminhões)</option>
            {trucks.map((truck) => (
              <option key={truck.id} value={truck.id}>
                Pipa {String(truck.number).padStart(2, '0')} • {truck.license_plate}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleResetMocks}
            className="min-h-[42px] px-3.5 py-2 rounded-xl border border-outline-variant/70 dark:border-slate-700 text-xs font-semibold text-on-surface-variant hover:bg-surface-container transition-colors"
          >
            Restaurar Mock
          </button>
          <button
            type="button"
            onClick={openNewEntryModal}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-primary text-on-primary hover:opacity-95 text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition-opacity"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
            Registrar Abastecimento
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <section aria-label="Indicadores do período" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          title="Gasto no Período"
          value={formatCurrency(metrics.total_brl)}
          icon="payments"
          subtitle={`${metrics.entries_count} lançamento(s) no mês`}
          tone="danger"
        />
        <KpiCard
          title="Volume Abastecido"
          value={`${formatNumber(metrics.total_liters, 1)} L`}
          icon="local_gas_station"
          subtitle="Diesel + Arla 32"
          tone="primary"
        />
        <KpiCard
          title="Preço Médio Diesel"
          value={metrics.avg_price_per_liter_brl > 0 ? `${formatCurrency(metrics.avg_price_per_liter_brl)}/L` : '-'}
          icon="sell"
          subtitle="Ponderado por litragem"
          tone="amber"
        />
        <KpiCard
          title="Média da Frota"
          value={metrics.fleet_avg_km_per_liter !== null ? `${formatNumber(metrics.fleet_avg_km_per_liter, 2)} km/L` : '-'}
          icon="speed"
          subtitle="Considerando tanques completos"
          tone="secondary"
        />
      </section>

      {/* Desempenho por Caminhao */}
      <section className="bg-surface-container-lowest rounded-2xl border border-outline-variant/70 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-outline-variant/50 dark:border-slate-800 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-on-surface">
              Desempenho por Caminhão
            </h2>
            <p className="text-xs text-on-surface-variant">
              Consolidado de litragem, distância apurada por hodômetro e custo operacional por km.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-surface-container-low/70 dark:bg-slate-800/60 text-[11px] uppercase tracking-wider text-on-surface-variant font-bold border-b border-outline-variant/50 dark:border-slate-800">
                <th className="px-5 py-3">Caminhão</th>
                <th className="px-4 py-3 text-right">Abastec.</th>
                <th className="px-4 py-3 text-right">Litros</th>
                <th className="px-4 py-3 text-right">Total Gasto</th>
                <th className="px-4 py-3 text-right">Km Apurado</th>
                <th className="px-4 py-3 text-right">Média (km/L)</th>
                <th className="px-5 py-3 text-right">Custo / km</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40 dark:divide-slate-800">
              {truckSummaries.map((item) => (
                <tr key={item.truck_id} className="hover:bg-surface-container-low/50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-5 py-3.5 font-semibold text-on-surface whitespace-nowrap">
                    Pipa {String(item.truck_number).padStart(2, '0')}
                    <span className="ml-2 text-xs font-mono text-on-surface-variant">
                      {item.license_plate}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono">{item.entries_count}</td>
                  <td className="px-4 py-3.5 text-right font-mono">
                    {formatNumber(item.total_liters, 1)} L
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-bold">
                    {formatCurrency(item.total_brl)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono">
                    {item.distance_km > 0 ? `${item.distance_km.toLocaleString('pt-BR')} km` : '-'}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-bold text-secondary">
                    {item.avg_km_per_liter !== null ? `${formatNumber(item.avg_km_per_liter, 2)} km/L` : '-'}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono">
                    {item.cost_per_km_brl !== null ? formatCurrency(item.cost_per_km_brl) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Historico de Abastecimentos */}
      <section className="bg-surface-container-lowest rounded-2xl border border-outline-variant/70 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-outline-variant/50 dark:border-slate-800">
          <h2 className="text-sm sm:text-base font-bold text-on-surface">
            Histórico de Abastecimentos
          </h2>
          <p className="text-xs text-on-surface-variant">
            Registros em {formatMonthLabel(selectedMonth)}.
          </p>
        </div>

        {periodEntries.length === 0 ? (
          <div className="p-10 text-center text-sm text-on-surface-variant">
            Nenhum abastecimento encontrado para o filtro selecionado.
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-surface-container-low/70 dark:bg-slate-800/60 text-[11px] uppercase tracking-wider text-on-surface-variant font-bold border-b border-outline-variant/50 dark:border-slate-800">
                    <th className="px-5 py-3">Data</th>
                    <th className="px-4 py-3">Caminhão / Motorista</th>
                    <th className="px-4 py-3">Produto / Posto</th>
                    <th className="px-4 py-3 text-right">Hodômetro</th>
                    <th className="px-4 py-3 text-right">Litros</th>
                    <th className="px-4 py-3 text-right">R$/L</th>
                    <th className="px-4 py-3 text-right">Total</th>
                    <th className="px-4 py-3 text-right">Rendimento</th>
                    <th className="px-5 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/40 dark:divide-slate-800">
                  {periodEntries.map((entry) => (
                    <tr key={entry.id} className="hover:bg-surface-container-low/50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="px-5 py-3.5 font-mono text-xs whitespace-nowrap">
                        {formatDateBr(entry.date)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-on-surface">
                          Pipa {String(entry.truck_number).padStart(2, '0')}
                        </div>
                        <div className="text-xs text-on-surface-variant">
                          {entry.driver_name || 'Motorista não informado'}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-on-surface">
                          {FUEL_TYPE_LABELS[entry.fuel_type]}
                        </div>
                        <div className="text-xs text-on-surface-variant">
                          {entry.station_name || '-'}
                          {entry.invoice_number ? ` • ${entry.invoice_number}` : ''}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs whitespace-nowrap">
                        <div>{entry.odometer_km.toLocaleString('pt-BR')} km</div>
                        {entry.delta_km !== null && (
                          <div className="text-[11px] text-on-surface-variant">
                            +{entry.delta_km.toLocaleString('pt-BR')} km
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono whitespace-nowrap">
                        {formatNumber(entry.liters, 1)} L
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono whitespace-nowrap">
                        {formatCurrency(entry.price_per_liter_brl)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-bold whitespace-nowrap">
                        {formatCurrency(entry.total_brl)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono whitespace-nowrap">
                        {entry.km_per_liter !== null ? (
                          <span className="font-bold text-secondary">
                            {formatNumber(entry.km_per_liter, 2)} km/L
                          </span>
                        ) : entry.fuel_type === 'arla_32' ? (
                          <span className="text-xs text-on-surface-variant">N/A</span>
                        ) : (
                          <span className="text-xs text-on-surface-variant">Parcial / Base</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteEntry(entry.id)}
                          className="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error-container/30 transition-colors"
                          aria-label={`Excluir abastecimento de ${formatDateBr(entry.date)}`}
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-outline-variant/50 dark:divide-slate-800">
              {periodEntries.map((entry) => (
                <div key={entry.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-on-surface">
                        Pipa {String(entry.truck_number).padStart(2, '0')} • {FUEL_TYPE_LABELS[entry.fuel_type]}
                      </p>
                      <p className="text-xs text-on-surface-variant">
                        {formatDateBr(entry.date)} • {entry.driver_name || 'Sem motorista'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteEntry(entry.id)}
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-on-surface-variant hover:text-error"
                      aria-label={`Excluir abastecimento de ${formatDateBr(entry.date)}`}
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs bg-surface-container-low dark:bg-slate-800/50 rounded-xl p-2.5">
                    <div>
                      <span className="text-on-surface-variant block">Total</span>
                      <span className="font-mono font-bold">{formatCurrency(entry.total_brl)}</span>
                    </div>
                    <div>
                      <span className="text-on-surface-variant block">Volume</span>
                      <span className="font-mono font-semibold">{formatNumber(entry.liters, 1)} L</span>
                    </div>
                    <div>
                      <span className="text-on-surface-variant block">Média</span>
                      <span className="font-mono font-bold text-secondary">
                        {entry.km_per_liter !== null ? `${formatNumber(entry.km_per_liter, 2)} km/L` : '-'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Modal: Registrar Abastecimento */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-fuel-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsModalOpen(false);
          }}
        >
          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/70 dark:border-slate-800 shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-outline-variant/50 dark:border-slate-800 pb-3.5 mb-4">
              <h2 id="new-fuel-modal-title" className="text-base font-bold text-on-surface">
                Registrar Abastecimento
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container"
                aria-label="Fechar modal"
              >
                <span className="material-symbols-outlined" aria-hidden="true">close</span>
              </button>
            </div>

            <form onSubmit={handleSubmitEntry} className="space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-error-container text-error text-xs font-semibold">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">Data</label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-outline-variant dark:border-slate-700 bg-surface text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">Caminhão</label>
                  <select
                    value={formTruckId}
                    onChange={(e) => setFormTruckId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-outline-variant dark:border-slate-700 bg-surface text-sm"
                    required
                  >
                    {trucks.map((truck) => (
                      <option key={truck.id} value={truck.id}>
                        Pipa {String(truck.number).padStart(2, '0')} ({truck.license_plate})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">Produto</label>
                  <select
                    value={formFuelType}
                    onChange={(e) => setFormFuelType(e.target.value as FuelType)}
                    className="w-full px-3 py-2 rounded-xl border border-outline-variant dark:border-slate-700 bg-surface text-sm"
                  >
                    <option value="diesel_s10">Diesel S-10</option>
                    <option value="diesel_s500">Diesel S-500</option>
                    <option value="arla_32">Arla 32</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">Motorista</label>
                  <select
                    value={formDriverId}
                    onChange={(e) => setFormDriverId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-outline-variant dark:border-slate-700 bg-surface text-sm"
                  >
                    <option value="">Não informado</option>
                    {drivers.map((driver) => (
                      <option key={driver.id} value={driver.id}>
                        {driver.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">Litros</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.1"
                    value={formLiters}
                    onChange={(e) => setFormLiters(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-outline-variant dark:border-slate-700 bg-surface text-sm font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">Preço / Litro (R$)</label>
                  <input
                    type="number"
                    step="0.001"
                    min="0.01"
                    value={formPricePerLiter}
                    onChange={(e) => setFormPricePerLiter(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-outline-variant dark:border-slate-700 bg-surface text-sm font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">Hodômetro (km)</label>
                  <input
                    type="number"
                    min="1"
                    value={formOdometer}
                    onChange={(e) => setFormOdometer(e.target.value)}
                    placeholder={lastOdometerForFormTruck ? `Ex: ${lastOdometerForFormTruck + 450}` : 'Km atual'}
                    className="w-full px-3 py-2 rounded-xl border border-outline-variant dark:border-slate-700 bg-surface text-sm font-mono"
                    required
                  />
                </div>
              </div>

              {lastOdometerForFormTruck !== null && (
                <p className="text-[11px] text-on-surface-variant">
                  Último hodômetro registrado para este caminhão:{' '}
                  <strong className="font-mono">{lastOdometerForFormTruck.toLocaleString('pt-BR')} km</strong>
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">Posto (opcional)</label>
                  <input
                    type="text"
                    value={formStation}
                    onChange={(e) => setFormStation(e.target.value)}
                    placeholder="Ex: Posto Modelo Norte"
                    className="w-full px-3 py-2 rounded-xl border border-outline-variant dark:border-slate-700 bg-surface text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">Nota / Cupom (opcional)</label>
                  <input
                    type="text"
                    value={formInvoice}
                    onChange={(e) => setFormInvoice(e.target.value)}
                    placeholder="Ex: NF-10710"
                    className="w-full px-3 py-2 rounded-xl border border-outline-variant dark:border-slate-700 bg-surface text-sm font-mono"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-on-surface cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={formFullTank}
                  onChange={(e) => setFormFullTank(e.target.checked)}
                  className="rounded border-outline-variant"
                />
                Tanque completado neste abastecimento (usado para calcular km/L exato)
              </label>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">Observações (opcional)</label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Anotações operacionais"
                  className="w-full px-3 py-2 rounded-xl border border-outline-variant dark:border-slate-700 bg-surface text-sm"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-outline-variant/50 dark:border-slate-800">
                <div>
                  <span className="text-[11px] text-on-surface-variant block">Total calculado</span>
                  <span className="text-base font-extrabold font-mono text-on-surface">
                    {formatCurrency(estimatedTotalBrl)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="min-h-[40px] px-4 py-2 rounded-xl border border-outline-variant/70 text-xs font-semibold text-on-surface-variant hover:bg-surface-container"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:opacity-95"
                  >
                    Salvar Lançamento
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
