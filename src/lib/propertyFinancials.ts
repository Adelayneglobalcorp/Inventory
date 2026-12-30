// Datos que pueden faltar al publicar una propiedad y completarse después.
// Un dato pendiente se guarda como null (nunca 0) y los cálculos que dependen
// de él también quedan en null, para no mostrar ganancias o pérdidas falsas.

export const PENDING_ALLOWED = [
  'year_built', 'arv', 'rehab_cost', 'other_costs', 'monthly_rent', 'operating_expenses',
] as const;
export type PendingField = typeof PENDING_ALLOWED[number];

export const isEmptyValue = (v: unknown) =>
  v === '' || v === null || v === undefined || (typeof v === 'number' && Number.isNaN(v));

export const pendingFields = (p: object): PendingField[] =>
  PENDING_ALLOWED.filter((f) => isEmptyValue((p as Record<string, unknown>)[f]));

const numberOrNull = (v: unknown): number | null => {
  if (isEmptyValue(v)) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const round2 = (n: number) => parseFloat(n.toFixed(2));

export function computeFinancials(p: object) {
  const v = p as Record<string, unknown>;
  const price = numberOrNull(v.price);
  const rehab = numberOrNull(v.rehab_cost);
  const other = numberOrNull(v.other_costs);
  const arv = numberOrNull(v.arv);
  const rent = numberOrNull(v.monthly_rent);
  const expenses = numberOrNull(v.operating_expenses);

  const total_investment = price === null || rehab === null || other === null ? null : price + rehab + other;
  const net_profit = arv === null || total_investment === null ? null : arv - total_investment;
  const roi = net_profit === null || !total_investment ? null : round2((net_profit / total_investment) * 100);
  const annual_income = rent === null ? null : rent * 12;
  const annual_noi = annual_income === null || expenses === null ? null : annual_income - expenses * 12;
  const cap_rate = annual_noi === null || !price ? null : round2((annual_noi / price) * 100);
  return { total_investment, net_profit, roi, annual_income, annual_noi, cap_rate };
}

/** Deja el formulario listo para guardar: pendientes en null y cálculos coherentes. */
export function toPropertyPayload<T extends object>(form: T): T {
  const pending = Object.fromEntries(pendingFields(form).map((f) => [f, null]));
  return { ...form, ...pending, ...computeFinancials(form) };
}
