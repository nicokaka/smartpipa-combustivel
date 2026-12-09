const CANONICAL_TZ = 'America/Sao_Paulo';

const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export function formatCurrency(value: number | null | undefined): string {
  const num = Number(value);
  if (!Number.isFinite(num)) return 'R$ 0,00';
  return num.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatNumber(value: number | null | undefined, decimals = 1): string {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  return num.toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatDateBr(ymd: string): string {
  if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return ymd || '-';
  const [y, m, d] = ymd.split('-');
  return `${d}/${m}/${y}`;
}

export function getTodayYmd(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: CANONICAL_TZ });
}

export function getCurrentMonthYear(): string {
  return getTodayYmd().slice(0, 7);
}

export function shiftMonthYear(monthYear: string, deltaMonths: number): string {
  const [rawY, rawM] = monthYear.split('-').map(Number);
  const year = Number.isFinite(rawY) ? rawY : new Date().getFullYear();
  const month = Number.isFinite(rawM) ? rawM : new Date().getMonth() + 1;
  const dt = new Date(Date.UTC(year, month - 1 + deltaMonths, 15));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function formatMonthLabel(monthYear: string): string {
  const [y, m] = monthYear.split('-').map(Number);
  if (!Number.isFinite(y) || !Number.isFinite(m) || m < 1 || m > 12) {
    return monthYear;
  }
  return `${MONTH_NAMES_PT[m - 1]} ${y}`;
}
