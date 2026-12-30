// Vista pública de una propiedad (enlace que se comparte por WhatsApp a personas sin acceso a la app).
// Solo se piden y se muestran datos generales: nunca la dirección, el título (suele ser la dirección),
// la descripción ni las cifras de inversión.
import type { TFunction } from 'i18next';
import type { Property, PropertyStatus } from '@/types/property';
import { supabase } from '@/lib/supabase';

export interface PublicProperty {
  id: string;
  city: string;
  state: string;
  zip_code: string;
  price: number;
  bedrooms: number | null;
  bathrooms: number | null;
  sqft: number | null;
  property_type: string | null;
  status: PropertyStatus;
  photos: string[];
}

export const PUBLIC_COLUMNS =
  'id,city,state,zip_code,price,bedrooms,bathrooms,sqft,property_type,status,property_images(url,is_primary,sort_order)';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** `slug` = `ciudad-xxxxxxxx` (primeros 8 caracteres del id). `null` = no existe o ya no está publicada. Lanza si falla la conexión. */
export async function getPublicProperty(slug: string): Promise<PublicProperty | null> {
  const code = /(?:^|-)([0-9a-f]{8})$/i.exec(slug)?.[1];
  if (!code && !UUID.test(slug)) return null;
  const query = supabase.from('properties').select(PUBLIC_COLUMNS);
  const { data, error } = await (code
    ? query.gte('id', `${code}-0000-0000-0000-000000000000`).lte('id', `${code}-ffff-ffff-ffff-ffffffffffff`)
    : query.eq('id', slug)).limit(2);
  if (error) throw new Error(error.message);
  // Si dos ids empezaran igual, mejor no mostrar nada que mostrar la propiedad equivocada.
  if (data?.length !== 1) return null;
  const { property_images, ...rest } = data[0] as unknown as Omit<PublicProperty, 'photos'> & Pick<Property, 'property_images'>;
  return {
    ...rest,
    photos: [...(property_images ?? [])]
      .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order)
      .map((i) => i.url),
  };
}

const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i);
/**
 * Fotos destacadas, en el orden en que se cargaron: 4 en la portada y 6 en el mosaico.
 * Con pocas fotos el mosaico repite las de la portada en vez de quedar vacío.
 */
export const featuredPhotos = (total: number) => ({
  hero: range(0, Math.min(4, total)),
  mosaic: total >= 10 ? range(4, 10) : range(0, Math.min(6, total)),
});

export const zoneOf = (p: Pick<Property, 'city' | 'state' | 'zip_code'>) =>
  [p.city, [p.state, p.zip_code].filter(Boolean).join(' ')].filter(Boolean).join(', ');

// El id de quien comparte viaja en base 62: 22 letras y números en vez de 36 caracteres.
const DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
export function shortenRef(uuid: string): string {
  let n = BigInt(`0x${uuid.replace(/-/g, '')}`);
  let out = '';
  for (let i = 0; i < 22; i++) { out = DIGITS[Number(n % BigInt(62))] + out; n /= BigInt(62); }
  return out;
}
export function expandRef(code: string): string | null {
  if (UUID.test(code)) return code;
  if (!/^[0-9A-Za-z]{22}$/.test(code)) return null;
  const hex = [...code].reduce((n, c) => n * BigInt(62) + BigInt(DIGITS.indexOf(c)), BigInt(0)).toString(16).padStart(32, '0');
  return hex.length === 32 ? hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5') : null;
}

const citySlug = (city: string) =>
  (city ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// En pruebas locales (.env.local) el enlace apunta a una dirección que sí abre desde el celular.
const shareOrigin = () => import.meta.env.VITE_SHARE_ORIGIN?.trim() || window.location.origin;

/**
 * /p/es/fort-lauderdale-0fc16a5e/<quien comparte>
 * Todo va en la ruta: algunas apps y avisos intermedios borran lo que sigue al «?».
 * `ref` = usuario que comparte: la página muestra el contacto que esa persona publicó.
 */
export const publicPropertyUrl = (p: Pick<Property, 'id' | 'city'>, lang: 'es' | 'en', ref?: string) =>
  `${shareOrigin()}/p/${lang}/${[citySlug(p.city), p.id.slice(0, 8)].filter(Boolean).join('-')}${ref ? `/${shortenRef(ref)}` : ''}`;

/** Enlace que abre WhatsApp con el mensaje listo; la persona elige a quién enviarlo. */
export function whatsappShareUrl(p: Property, t: TFunction, lang: 'es' | 'en', ref?: string): string {
  const n = (v: number) => v.toLocaleString('en-US');
  const facts = [
    p.bedrooms ? `${p.bedrooms} ${t('uiFixes.bedroomsShort')}` : '',
    p.bathrooms ? `${p.bathrooms} ${t('uiFixes.bathroomsShort')}` : '',
    p.sqft ? `${n(p.sqft)} ft²` : '',
  ].filter(Boolean).join(' · ');
  const text = [
    `🏡 *${t('publicProperty.messageTitle', { zone: zoneOf(p), interpolation: { escapeValue: false } })}*`,
    `💰 $${n(Number(p.price))}`,
    ...(facts ? [`📐 ${facts}`] : []),
    '',
    t('publicProperty.messageLink'),
    publicPropertyUrl(p, lang, ref),
  ].join('\n');
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
}
