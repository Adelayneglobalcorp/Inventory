import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { ReactNode } from 'react';
import { expect, it, vi } from 'vitest';
import { TooltipProvider } from '@/components/ui/tooltip';
import '@/lib/i18n';

const base = { address: '1 Main St', city: 'Miami', state: 'FL', price: 300000, status: 'available', bedrooms: 3, bathrooms: 2 };
vi.mock('@/lib/properties', () => ({
  getProperties: async () => ({ error: null, data: [
    { ...base, id: 'pending', arv: null, rehab_cost: null },
    { ...base, id: 'full', arv: 450000, rehab_cost: 40000 },
  ] }),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
// Radix Select no funciona en jsdom: se reemplaza por un <select> nativo.
vi.mock('@/components/ui/select', () => {
  const Pass = ({ children }: { children?: ReactNode }) => <>{children}</>;
  return {
    Select: ({ children, onValueChange }: { children?: ReactNode; onValueChange?: (v: string) => void }) => (
      <select onChange={(e) => onValueChange?.(e.target.value)}><option value="" />{children}</select>
    ),
    SelectTrigger: () => null, SelectValue: () => null, SelectContent: Pass, SelectGroup: Pass, SelectLabel: () => null,
    SelectItem: ({ value }: { value: string }) => <option value={value}>{value}</option>,
  };
});

import FixFlipCalculatorPage from './FixFlipCalculatorPage';

const arv = () => document.getElementById('fix-flip-arv') as HTMLInputElement;

it('resalta ARV y reparación cuando la propiedad no los trae, y se apaga al escribirlos', async () => {
  render(<MemoryRouter><TooltipProvider><FixFlipCalculatorPage /></TooltipProvider></MemoryRouter>);
  await waitFor(() => expect(document.querySelector('option[value="pending"]')).toBeTruthy());
  const picker = document.querySelector('option[value="pending"]')!.closest('select')!;

  expect(arv().className).not.toContain('border-amber-500');
  fireEvent.change(picker, { target: { value: 'pending' } });
  expect(arv().className).toContain('border-amber-500');
  expect(document.getElementById('fix-flip-rehabBudget')!.className).toContain('border-amber-500');
  expect(screen.getByText(/does not include yet|aún no trae/)).toBeTruthy();

  fireEvent.focus(arv());
  fireEvent.change(arv(), { target: { value: '450000' } });
  fireEvent.blur(arv());
  expect(arv().className).not.toContain('border-amber-500');

  fireEvent.change(picker, { target: { value: 'full' } });
  expect(screen.queryByText(/does not include yet|aún no trae/)).toBeNull();
});
