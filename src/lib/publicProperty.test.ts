import { describe, expect, it } from 'vitest';
import i18n from '@/lib/i18n';
import type { Property } from '@/types/property';
import { PUBLIC_COLUMNS, expandRef, featuredPhotos, getPublicProperty, publicPropertyUrl, shortenRef, whatsappShareUrl } from './publicProperty';

const property = {
  id: '0fc16a5e-ddff-4516-aa8e-f529203f55d2', title: '1424 NW 2nd Ave', address: '1424 NW 2nd Ave',
  city: 'Fort Lauderdale', state: 'FL', zip_code: '33311', price: 339990, bedrooms: 3, bathrooms: 2, sqft: 1358,
  description: 'Lockbox 1234', arv: 500000, monthly_rent: 2295,
} as Property;

describe('compartir por WhatsApp', () => {
  it.each(['es', 'en'] as const)('mensaje en %s: zona, precio y enlace, sin la dirección', (lang) => {
    const url = new URL(whatsappShareUrl(property, i18n.getFixedT(lang), lang));
    const text = url.searchParams.get('text')!;
    expect(text).toContain('Fort Lauderdale, FL 33311');
    expect(text).toContain('$339,990');
    expect(text).toContain(`/p/${lang}/fort-lauderdale-0fc16a5e`);
    expect(text).not.toMatch(/1424|2nd Ave|Lockbox|500,000|2,295|publicProperty\./);
  });

  it('la vista pública no pide dirección, título, descripción ni cifras de inversión', () => {
    expect(PUBLIC_COLUMNS).not.toMatch(/address|title|description|arv|rent|roi|cost|owner|\*/);
  });

  it('fotos destacadas: siempre existen y con muchas no se repiten', () => {
    for (const total of [1, 2, 5, 6, 9, 10, 36]) {
      const { hero, mosaic } = featuredPhotos(total);
      expect(mosaic).toHaveLength(Math.min(6, total));
      expect(Math.max(...hero, ...mosaic)).toBeLessThan(total);
    }
    expect(featuredPhotos(36)).toEqual({ hero: [0, 1, 2, 3], mosaic: [4, 5, 6, 7, 8, 9] });
  });

  it('el enlace corto conserva quién comparte', () => {
    for (const id of ['00000000-0000-0000-0000-000000000001', 'ffffffff-ffff-ffff-ffff-ffffffffffff', property.id]) {
      expect(shortenRef(id)).toMatch(/^[0-9A-Za-z]{22}$/);
      expect(expandRef(shortenRef(id))).toBe(id);
    }
    expect(expandRef('')).toBeNull();
    expect(expandRef('z'.repeat(22))).toBeNull();
    expect(new URL(publicPropertyUrl({ ...property, city: 'Doral / Peñón' }, 'en')).pathname).toBe('/p/en/doral-penon-0fc16a5e');
  });

  it('un enlace mal escrito no consulta nada', async () => {
    expect(await getPublicProperty('abc')).toBeNull();
  });
});
