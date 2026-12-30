// Lee el mensaje de una propiedad tal como llega por WhatsApp y lo convierte
// en los campos del formulario. Sin IA: reglas fijas sobre el formato habitual
//   "1424 NW 2nd Ave, Fort Lauderdale, FL 33311"
//   "3 Beds | 2 Baths | 1,358 sf | 0.15 acres | 1970 built"
//   …descripción… / Comparables / "Asking: $339,990" / "ARV: $500,000+" / link de Dropbox
// Lo que no encuentra queda vacío y se reporta en `missing` para llenarlo a mano.

export interface DealImport {
  fields: {
    title?: string;
    address?: string;
    city?: string;
    state?: string;
    zip_code?: string;
    bedrooms?: number;
    bathrooms?: number;
    sqft?: number;
    year_built?: number;
    price?: number;
    arv?: number;
    monthly_rent?: number;
    property_type?: string;
    description?: string;
  };
  dropboxUrl: string | null;
  /** Campos obligatorios del formulario que el mensaje no trae. */
  missing: string[];
}

/** Campos obligatorios del formulario (mismo orden en que aparecen). */
export const REQUIRED_FIELDS = [
  "title", "property_type", "address", "city", "state", "zip_code",
  "bedrooms", "bathrooms", "sqft", "year_built", "description",
  "price", "arv", "rehab_cost", "other_costs", "monthly_rent", "operating_expenses",
] as const;

const num = (s: string | undefined): number | undefined => {
  if (!s) return undefined;
  const n = parseFloat(s.replace(/[,$\s]/g, ""));
  return Number.isFinite(n) ? n : undefined;
};

/** "$295,000", "$500,000+", "$1.2M", "$450k" → número */
const money = (raw: string | undefined): number | undefined => {
  if (!raw) return undefined;
  const m = raw.match(/([\d,]+(?:\.\d+)?)\s*([kKmM])?/);
  if (!m) return undefined;
  let n = num(m[1]);
  if (n === undefined) return undefined;
  if (m[2]?.toLowerCase() === "k") n *= 1_000;
  if (m[2]?.toLowerCase() === "m") n *= 1_000_000;
  return n;
};

const ADDRESS_RE = /^(.+?),\s*([^,]+?),\s*([A-Za-z]{2})\.?\s+(\d{5})(?:-\d{4})?\s*$/;
const DROPBOX_RE = /https?:\/\/(?:www\.)?dropbox\.com\/\S+/i;
const STATS_RE = /\b(beds?|bd|baths?|ba|sf|sq\.?\s*ft|sqft|acres?|built)\b/i;
const PRICE_LINE_RE = /^(asking|price|arv)\b/i;

function propertyType(text: string): string | undefined {
  const t = text.toLowerCase();
  if (/\btriplex\b/.test(t)) return "Multi-Family (Triplex)";
  if (/\bduplex\b/.test(t)) return "Multi-Family (Duplex)";
  if (/\b(fourplex|quadplex|4-plex)\b/.test(t)) return "Multi-Family (Fourplex)";
  if (/\btwo homes\b|\b2 homes\b/.test(t)) return "Multi-Family (2 homes)";
  if (/\bmulti-?family\b/.test(t)) return "Multi-Family";
  if (/\btownho(use|me)\b/.test(t)) return "Townhouse";
  if (/\bcondo\b/.test(t)) return "Condo";
  if (/\b(vacant )?land\b|\blot only\b/.test(t)) return undefined;
  if (/\bsingle[- ]family\b/.test(t)) return "Single Family";
  return undefined;
}

export function parseDealMessage(raw: string): DealImport {
  const text = (raw || "").replace(/\r/g, "").replace(/\u00a0/g, " ");
  const lines = text.split("\n").map((l) => l.trim());
  const f: DealImport["fields"] = {};

  // Link de Dropbox
  const dbx = text.match(DROPBOX_RE);
  const dropboxUrl = dbx ? dbx[0].replace(/[).,]+$/, "") : null;

  // Dirección: primera línea con "calle, ciudad, ST 12345"
  const addrIdx = lines.findIndex((l) => ADDRESS_RE.test(l));
  if (addrIdx >= 0) {
    const m = lines[addrIdx].match(ADDRESS_RE)!;
    f.address = m[1].trim();
    f.city = m[2].trim();
    f.state = m[3].toUpperCase();
    f.zip_code = m[4];
    f.title = f.address;
  }

  // Datos sueltos (pueden venir en una línea con "|" o en varias)
  const beds = text.match(/(\d+(?:\.\d+)?)\s*(?:beds?|bd|bedrooms?)\b/i);
  const baths = text.match(/(\d+(?:\.\d+)?)\s*(?:baths?|ba|bathrooms?)\b/i);
  const sqft = text.match(/([\d,]{3,})\s*(?:sf|sq\.?\s*ft\.?|sqft|square feet)\b/i);
  const acres = text.match(/(\d*\.?\d+)\s*acres?\b/i);
  const built = text.match(/(?:(\d{4})\s*built|built\s*(?:in\s*)?(\d{4})|year built:?\s*(\d{4}))/i);
  f.bedrooms = num(beds?.[1]);
  f.bathrooms = num(baths?.[1]);
  f.sqft = num(sqft?.[1]);
  const year = num(built?.[1] || built?.[2] || built?.[3]);
  if (year && year > 1800 && year <= new Date().getFullYear() + 5) f.year_built = year;

  // Precio y ARV
  f.price = money(text.match(/\b(?:asking|price)\s*(?:price)?\s*:?\s*\$?\s*([\d,.]+\s*[kKmM]?)/i)?.[1]);
  f.arv = money(text.match(/\bARV\b\s*:?\s*\$?\s*([\d,.]+\s*[kKmM]?)/i)?.[1]);

  // Renta mensual: ingreso bruto declarado o la suma de "rented for $X"
  const gross = text.match(/gross rental income of\s*\$([\d,]+)/i);
  if (gross) f.monthly_rent = num(gross[1]);
  else {
    const rents = [...text.matchAll(/rented for\s*\$([\d,]+)/gi)].map((m) => num(m[1]) || 0);
    if (rents.length) f.monthly_rent = rents.reduce((a, b) => a + b, 0);
  }

  f.property_type = propertyType(text);

  // Descripción: todo lo que no es dirección, línea de datos, precio/ARV ni link
  const body: string[] = [];
  lines.forEach((l, i) => {
    if (i === addrIdx) return;
    if (DROPBOX_RE.test(l)) return;
    if (PRICE_LINE_RE.test(l)) return;
    if (l.includes("|") && STATS_RE.test(l) && !/sold/i.test(l)) return;
    body.push(l);
  });
  let description = body.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  const lot = num(acres?.[1]);
  if (lot) description += `${description ? "\n\n" : ""}Lot size: ${lot} acres.`;
  if (description) f.description = description;

  // Quitar indefinidos
  (Object.keys(f) as (keyof typeof f)[]).forEach((k) => f[k] === undefined && delete f[k]);

  const missing = REQUIRED_FIELDS.filter((k) => (f as Record<string, unknown>)[k] === undefined);
  return { fields: f, dropboxUrl, missing };
}
