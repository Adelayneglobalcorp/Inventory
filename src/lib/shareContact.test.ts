import { describe, expect, it } from 'vitest';
import { cleanContact } from '../../supabase/functions/share-contact/contact';
import { phoneDigits, validPhone } from './shareContact';

describe('contacto público de quien comparte', () => {
  it('entrega solo nombre, correo y teléfono, y nada más de la cuenta', () => {
    expect(cleanContact({ name: ' Ana  Ruiz ', email: 'ana@test.com', phone: '+1 (305) 555-0101', role: 'admin', address: 'x' }))
      .toEqual({ name: 'Ana Ruiz', email: 'ana@test.com', phone: '+1 (305) 555-0101' });
  });
  it('respeta lo que la persona ocultó', () => {
    expect(cleanContact({ phone: '3055550101' })).toEqual({ phone: '3055550101' });
    expect(cleanContact({ email: 'ana@test.com' })).toEqual({ email: 'ana@test.com' });
  });
  it('sin teléfono ni correo válidos no hay contacto', () => {
    for (const bad of [null, undefined, 'x', {}, { name: 'Ana' }, { phone: '123' }, { email: 'no' }, { phone: { a: 1 } }]) expect(cleanContact(bad)).toBeNull();
  });
  it('teléfonos: EE. UU. sin código y otros países con +', () => {
    expect(phoneDigits('(305) 555-0101')).toBe('13055550101');
    expect(phoneDigits('+57 300 123 4567')).toBe('573001234567');
    expect(validPhone('300 123')).toBe(false);
    expect(validPhone('+1305555010')).toBe(false); // falta un dígito
    expect(validPhone('+1 305 555 0101')).toBe(true);
    expect(validPhone('305 555 0101')).toBe(true);
  });
});
