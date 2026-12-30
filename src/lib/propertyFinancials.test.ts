import { describe, expect, it } from 'vitest';
import { computeFinancials, pendingFields, toPropertyPayload } from './propertyFinancials';

const full = { price: 300000, rehab_cost: 40000, other_costs: 10000, arv: 420000, monthly_rent: 2400, operating_expenses: 600, year_built: 1970 };

describe('propertyFinancials', () => {
  it('calcula igual que antes cuando están todos los datos', () => {
    expect(computeFinancials(full)).toEqual({
      total_investment: 350000, net_profit: 70000, roi: 20, annual_income: 28800, annual_noi: 21600, cap_rate: 7.2,
    });
    expect(pendingFields(full)).toEqual([]);
  });

  it('sin ARV no inventa una pérdida', () => {
    const r = computeFinancials({ ...full, arv: '' });
    expect(r.net_profit).toBeNull();
    expect(r.roi).toBeNull();
    expect(r.total_investment).toBe(350000);
    expect(r.cap_rate).toBe(7.2);
  });

  it('sin costos no muestra una ganancia inflada; sin gastos no muestra NOI', () => {
    expect(computeFinancials({ ...full, rehab_cost: '' }).net_profit).toBeNull();
    const r = computeFinancials({ ...full, operating_expenses: null });
    expect([r.annual_income, r.annual_noi, r.cap_rate]).toEqual([28800, null, null]);
  });

  it('un 0 escrito a mano es un dato, no un pendiente', () => {
    expect(pendingFields({ ...full, rehab_cost: 0 })).toEqual([]);
    expect(computeFinancials({ ...full, rehab_cost: 0 }).net_profit).toBe(110000);
  });

  it('guarda null, nunca texto vacío', () => {
    const p = toPropertyPayload({ ...full, arv: '', year_built: '', title: 'x' } as Record<string, unknown>);
    expect(p.arv).toBeNull();
    expect(p.year_built).toBeNull();
    expect(p.title).toBe('x');
    expect(Object.values(p)).not.toContain('');
  });
});
