// Sirve la página pública de propiedades (/p/…) con la tarjeta que muestra WhatsApp: foto, zona, precio y datos.
// WhatsApp no ejecuta JavaScript, por eso las etiquetas deben ir ya escritas en el HTML.
//   node scripts/share-link-server.mjs <carpeta del build> [puerto]
// Solo entrega /p/… y los archivos del build; el resto va a la plataforma real.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { brotliCompressSync, constants } from 'node:zlib';

const root = resolve(process.argv[2] ?? 'dist');
const port = Number(process.argv[3] ?? 8092);
const LIVE = 'https://global360.buycash2day.com';
const API = 'https://tfvlgelxqsfyjigteagy.supabase.co';
// Clave pública del navegador (la misma de src/lib/supabase.ts)
const KEY = 'sb_publishable_RseH9XY6qAeEwSugDk66KQ_BlILymIz';
const COLUMNS = 'city,state,price,bedrooms,bathrooms,sqft,property_images(url,is_primary,sort_order)';
const TYPES = {
  '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.txt': 'text/plain',
};

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ENTITIES[c]);
const num = (v) => Number(v).toLocaleString('en-US');

async function findProperty(slug) {
  const code = /(?:^|-)([0-9a-f]{8})$/i.exec(slug)?.[1];
  if (!code) return null;
  const q = new URLSearchParams({ select: COLUMNS, limit: '2' });
  q.append('id', `gte.${code}-0000-0000-0000-000000000000`);
  q.append('id', `lte.${code}-ffff-ffff-ffff-ffffffffffff`);
  const res = await fetch(`${API}/rest/v1/properties?${q}`, { headers: { apikey: KEY }, signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`properties ${res.status}`);
  const rows = await res.json();
  return rows.length === 1 ? rows[0] : null;
}

function card(p, lang) {
  const es = lang === 'es';
  const facts = [
    p.bedrooms && `${p.bedrooms} ${es ? 'hab.' : 'beds'}`,
    p.bathrooms && `${p.bathrooms} ${es ? 'baños' : 'baths'}`,
    p.sqft && `${num(p.sqft)} ft²`,
  ].filter(Boolean);
  const photo = [...(p.property_images ?? [])]
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order)[0]?.url;
  return {
    title: `${[p.city, p.state].filter(Boolean).join(', ')} · $${num(p.price)}`,
    text: [...facts, es ? 'Ver fotos e información' : 'See photos and details'].join(' · '),
    // Recorte horizontal y liviano: WhatsApp descarta las imágenes pesadas.
    image: photo?.includes('/object/public/')
      ? `${photo.replace('/object/public/', '/render/image/public/')}?width=1200&height=630&resize=cover&quality=75`
      : photo,
  };
}

function withCard(html, c, lang) {
  const tags = [
    ['og:type', 'website'], ['og:site_name', 'Global 360'], ['og:locale', lang === 'es' ? 'es_US' : 'en_US'],
    ['og:title', c.title], ['og:description', c.text],
    ...(c.image ? [['og:image', c.image], ['og:image:width', '1200'], ['og:image:height', '630']] : []),
  ].map(([k, v]) => `<meta property="${k}" content="${esc(v)}">`);
  const head = [
    `<title>${esc(c.title)}</title>`,
    `<meta name="description" content="${esc(c.text)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    ...tags,
  ].join('\n');
  return html
    .replace(/<meta\s+(?:property="og:|name="(?:twitter:|description"))[^>]*>/g, '')
    .replace(/<title>.*?<\/title>/s, () => head);
}

// Comprimidos una sola vez: el build no cambia mientras el servidor corre.
const compressed = new Map();
const compress = (key, body) => {
  if (!compressed.has(key)) compressed.set(key, brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 9 } }));
  return compressed.get(key);
};

createServer(async (req, res) => {
  const send = (type, body, cache) =>
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff' }).end(body);
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end();
    const url = new URL(req.url, 'http://x');
    const path = decodeURIComponent(url.pathname);

    const link = /^\/p\/(es|en)\/([^/]+)(?:\/[^/]*)?$/.exec(path);
    if (link) {
      const [, lang, slug] = link;
      const html = await readFile(resolve(root, 'index.html'), 'utf8');
      const p = await findProperty(slug).catch((e) => { console.error(e.message); return null; });
      return send('text/html; charset=utf-8', p ? withCard(html, card(p, lang), lang) : html, 'no-store');
    }
    const file = resolve(root, `.${path}`);
    const type = TYPES[extname(file)];
    if (type && file.startsWith(root + sep)) {
      const body = await readFile(file).catch(() => null);
      if (!body) return res.writeHead(404).end();
      if (/\.(js|css|svg)$/.test(file) && /\bbr\b/.test(req.headers['accept-encoding'] ?? '')) {
        res.setHeader('Content-Encoding', 'br');
        return send(type, compress(file, body), 'public, max-age=3600');
      }
      return send(type, body, 'public, max-age=3600');
    }
    return res.writeHead(302, { Location: LIVE }).end();
  } catch {
    return res.headersSent ? res.end() : res.writeHead(400).end();
  }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
