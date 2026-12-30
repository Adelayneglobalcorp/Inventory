import type { Property } from '@/types/property';

const FALLBACK = '/inventory-bg.png';

/** Fotos de una propiedad con la principal primero; nunca vacío. */
export const photosOf = (property: Property): string[] => {
  const images = property.property_images ?? [];
  const primary = images.find((i) => i.is_primary);
  const urls = [...(primary ? [primary] : []), ...images.filter((i) => i !== primary)].map((i) => i.url).filter(Boolean);
  if (urls.length) return [...new Set(urls)];
  return [property.image_url || FALLBACK];
};

/** Punto de color de cada estado (siempre va junto a su texto). */
export const STATUS_DOT: Record<string, string> = { available: 'bg-emerald-400', on_sale: 'bg-amber-400', sold: 'bg-red-400' };
