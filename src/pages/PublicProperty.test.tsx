import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import '@/lib/i18n';
import PublicProperty from './PublicProperty';

vi.mock('@/lib/publicProperty', async (original) => ({
  ...(await original<typeof import('@/lib/publicProperty')>()),
  getPublicProperty: vi.fn(async () => ({
    id: '0fc16a5e-0000-0000-0000-000000000000', city: 'Miami', state: 'FL', zip_code: '33101', price: 100000,
    bedrooms: 3, bathrooms: 2, sqft: 1000, status: 'available', property_type: 'Single Family', photos: [],
  })),
}));

const Path = () => <output>{useLocation().pathname}</output>;

it('deja cambiar el idioma con el que llegó el enlace, y volver', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} });
  render(
    <MemoryRouter initialEntries={['/p/es/miami-0fc16a5e']}>
      <Routes><Route path="/p/:lang/:id/:ref?" element={<><PublicProperty /><Path /></>} /></Routes>
    </MemoryRouter>,
  );
  await screen.findByText('Disponible');

  fireEvent.click(screen.getByRole('button', { name: 'EN' }));
  await screen.findByText('Available');
  await new Promise((r) => setTimeout(r, 100));
  expect(screen.queryByText('Disponible')).toBeNull();
  // El enlace queda en el idioma elegido: al recargar o copiarlo no se pierde.
  expect(screen.getByRole('status').textContent).toBe('/p/en/miami-0fc16a5e');

  fireEvent.click(screen.getByRole('button', { name: 'ES' }));
  await waitFor(() => expect(screen.getByText('Disponible')).toBeTruthy());
});
