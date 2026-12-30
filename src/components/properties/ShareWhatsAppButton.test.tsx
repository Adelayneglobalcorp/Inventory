import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import i18n from '@/lib/i18n';
import type { Property } from '@/types/property';

const api = vi.hoisted(() => ({ loadContactForm: vi.fn(), saveContact: vi.fn() }));
vi.mock('@/lib/shareContact', async (original) => ({ ...(await original<object>()), ...api }));
import { ShareWhatsAppButton } from './ShareWhatsAppButton';

// jsdom no lo incluye y los interruptores de Radix lo usan
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });

const property = { id: '0fc16a5e-ddff-4516-aa8e-f529203f55d2', city: 'Miami', state: 'FL', zip_code: '33101', price: 100000 } as Property;
const tab = { opener: {}, location: { href: '' }, close: vi.fn() };

beforeEach(async () => {
  vi.clearAllMocks();
  tab.location.href = '';
  await i18n.changeLanguage('es');
  vi.spyOn(window, 'open').mockReturnValue(tab as unknown as Window);
  api.loadContactForm.mockResolvedValue({
    userId: '00000000-0000-0000-0000-000000000001', values: { name: '', email: 'ana@test.com', phone: '' }, visible: { name: true, email: true, phone: true },
  });
  api.saveContact.mockResolvedValue(undefined);
  render(<ShareWhatsAppButton property={property}>WhatsApp</ShareWhatsAppButton>);
  fireEvent.click(screen.getByRole('button', { name: 'Compartir por WhatsApp' }));
  await screen.findByLabelText('Nombre');
});

const send = () => fireEvent.click(screen.getByRole('button', { name: 'Guardar y abrir WhatsApp' }));

it('guarda todos los campos aunque cambien a la vez, sin los ocultos, y abre WhatsApp', async () => {
  act(() => {
    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Ana Ruiz' } });
    fireEvent.change(screen.getByLabelText('Teléfono / WhatsApp'), { target: { value: '(305) 555-0101' } });
    fireEvent.click(screen.getByRole('switch', { name: 'Mostrar Correo' }));
  });
  send();
  await waitFor(() => expect(tab.location.href).toContain('api.whatsapp.com'));
  expect(api.saveContact).toHaveBeenCalledWith({ name: 'Ana Ruiz', phone: '(305) 555-0101' });
  expect(decodeURIComponent(tab.location.href)).toContain('/p/es/miami-0fc16a5e/0000000000000000000001');
});

it('no comparte sin teléfono ni correo', () => {
  fireEvent.click(screen.getByRole('switch', { name: 'Mostrar Correo' }));
  send();
  expect(screen.getByRole('alert')).toHaveTextContent('al menos tu teléfono o tu correo');
  expect(api.saveContact).not.toHaveBeenCalled();
});

it('si no se pudo guardar, no abre WhatsApp', async () => {
  api.saveContact.mockRejectedValue(new Error('offline'));
  vi.spyOn(console, 'error').mockImplementation(() => {});
  send();
  await waitFor(() => expect(tab.close).toHaveBeenCalled());
  expect(tab.location.href).toBe('');
});
