// Baja todas las fotos de una carpeta pública de Dropbox (como .zip), las ordena y
// las comprime en el navegador. Devuelve File[] listos para el formulario de propiedad,
// que ya sabe subirlos a Supabase Storage. Sin llave de Dropbox ni dependencias nuevas.
import { supabase } from "./supabase";

export interface DropboxPhotosResult {
  files: File[];
  /** Archivos que no son imagen o que el navegador no pudo abrir (p. ej. HEIC). */
  skipped: string[];
}

type Progress = (msg: { phase: "download" | "photos"; done: number; total: number }) => void;

const IMG_RE = /\.(jpe?g|png|webp|gif|heic|heif)$/i;
const HEIC_RE = /\.(heic|heif)$/i;
const PLAN_RE = /sk(etch|ethc)|plano|floor\s*plan|\bplan\b/i;
const MAX_SIDE = 1600;
const QUALITY = 0.8;

// ── zip mínimo (stored + deflate, con zip64) ────────────────────────────────
interface ZipEntry { name: string; method: number; compSize: number; offset: number }

function readZipEntries(buf: ArrayBuffer): ZipEntry[] {
  const v = new DataView(buf);
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) {
    if (v.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("zip_invalid");
  let count = v.getUint16(eocd + 10, true);
  let cdOffset = v.getUint32(eocd + 16, true);
  // zip64: el EOCD trae 0xFFFF/0xFFFFFFFF y los valores reales van en el registro zip64
  if (cdOffset === 0xffffffff || count === 0xffff) {
    const loc = eocd - 20;
    if (loc >= 0 && v.getUint32(loc, true) === 0x07064b50) {
      const z64 = Number(v.getBigUint64(loc + 8, true));
      count = Number(v.getBigUint64(z64 + 32, true));
      cdOffset = Number(v.getBigUint64(z64 + 48, true));
    }
  }
  const dec = new TextDecoder();
  const out: ZipEntry[] = [];
  let p = cdOffset;
  for (let n = 0; n < count; n++) {
    if (v.getUint32(p, true) !== 0x02014b50) break;
    const method = v.getUint16(p + 10, true);
    let compSize = v.getUint32(p + 20, true);
    const uncompSize = v.getUint32(p + 24, true);
    const nameLen = v.getUint16(p + 28, true);
    const extraLen = v.getUint16(p + 30, true);
    const commentLen = v.getUint16(p + 32, true);
    let offset = v.getUint32(p + 42, true);
    const name = dec.decode(new Uint8Array(buf, p + 46, nameLen));
    // extra zip64 (id 0x0001): uncomp, comp, offset — solo los que vienen en 0xFFFFFFFF
    let e = p + 46 + nameLen;
    const eEnd = e + extraLen;
    while (e + 4 <= eEnd) {
      const id = v.getUint16(e, true), size = v.getUint16(e + 2, true);
      if (id === 0x0001) {
        let q = e + 4;
        if (uncompSize === 0xffffffff) q += 8;
        if (compSize === 0xffffffff) { compSize = Number(v.getBigUint64(q, true)); q += 8; }
        if (offset === 0xffffffff) offset = Number(v.getBigUint64(q, true));
      }
      e += 4 + size;
    }
    out.push({ name, method, compSize, offset });
    p += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

async function extract(buf: ArrayBuffer, entry: ZipEntry): Promise<Blob> {
  const v = new DataView(buf);
  const start = entry.offset + 30 + v.getUint16(entry.offset + 26, true) + v.getUint16(entry.offset + 28, true);
  const data = new Uint8Array(buf, start, entry.compSize);
  if (entry.method === 0) return new Blob([data]);
  if (entry.method === 8) {
    const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return await new Response(stream).blob();
  }
  throw new Error(`zip_method_${entry.method}`);
}

// ── fotos ───────────────────────────────────────────────────────────────────
const baseName = (path: string) => path.split("/").pop() || path;

/** Orden natural (IMG_2 antes que IMG_10); planos/sketch al final. */
export function sortPhotoNames(names: string[]): string[] {
  const coll = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
  return [...names].sort((a, b) => {
    const pa = PLAN_RE.test(baseName(a)) ? 1 : 0, pb = PLAN_RE.test(baseName(b)) ? 1 : 0;
    return pa - pb || coll.compare(baseName(a), baseName(b));
  });
}

/** Fotos de iPhone (.HEIC): Chrome/Edge no las abren; el convertidor (≈3 MB) se carga solo si aparece una. */
async function heicToBitmap(blob: Blob): Promise<ImageBitmap> {
  const { heicTo } = await import("heic-to");
  return heicTo({ blob, type: "bitmap" });
}

async function compress(blob: Blob, name: string): Promise<File> {
  const outName = baseName(name).replace(/\.[^.]+$/, "") + ".jpg";
  const heic = HEIC_RE.test(name);
  try {
    const bmp = heic ? await heicToBitmap(blob) : await createImageBitmap(blob);
    const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const out = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", QUALITY));
    if (out && (heic || out.size < blob.size)) return new File([out], outName, { type: "image/jpeg" });
  } catch (err) {
    // Un HEIC que no se pudo convertir no sirve en la web: se reporta como «no se cargó»
    if (heic) throw err;
    /* si no se puede comprimir, se usa el original */
  }
  return new File([blob], baseName(name), { type: blob.type || "image/jpeg" });
}

export async function fetchDropboxPhotos(folderUrl: string, onProgress?: Progress): Promise<DropboxPhotosResult> {
  // En local sin sesión se usa el proxy de Vite; con sesión, la misma función de Supabase que en producción
  if (import.meta.env.DEV && !(await supabase.auth.getSession()).data.session) {
    const u = new URL(folderUrl);
    u.searchParams.set("dl", "1");
    return photosFromZipUrl(`/__dropbox${u.pathname}${u.search}`, onProgress);
  }
  const { data, error } = await supabase.functions.invoke("dropbox-zip", { body: { url: folderUrl } });
  if (error || !data?.zipUrl) throw new Error(data?.error || error?.message || "dropbox_error");
  return photosFromZipUrl(data.zipUrl, onProgress);
}

/** Descarga el .zip (URL directa de dropboxusercontent) y saca las fotos comprimidas. */
export async function photosFromZipUrl(zipUrl: string, onProgress?: Progress): Promise<DropboxPhotosResult> {
  const res = await fetch(zipUrl);
  if (!res.ok || !res.body) throw new Error(`dropbox_download_${res.status}`);
  const total = Number(res.headers.get("content-length")) || 0;
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    onProgress?.({ phase: "download", done: got, total });
  }
  const buf = await new Blob(chunks).arrayBuffer();

  const entries = readZipEntries(buf).filter((e) => !e.name.endsWith("/") && !baseName(e.name).startsWith("."));
  const skipped = entries.filter((e) => !IMG_RE.test(e.name)).map((e) => baseName(e.name));
  const images = entries.filter((e) => IMG_RE.test(e.name));
  const order = sortPhotoNames(images.map((e) => e.name));
  const byName = new Map(images.map((e) => [e.name, e]));

  const files: File[] = [];
  for (let i = 0; i < order.length; i++) {
    onProgress?.({ phase: "photos", done: i, total: order.length });
    const entry = byName.get(order[i])!;
    try {
      files.push(await compress(await extract(buf, entry), entry.name));
    } catch {
      skipped.push(baseName(entry.name));
    }
  }
  onProgress?.({ phase: "photos", done: order.length, total: order.length });
  return { files, skipped };
}
