// Guarda una propiedad con sus fotos sin dejarla a medias ni duplicarla:
//  1. Primero se suben todas las fotos (con reintentos). Si alguna no sube, la propiedad no se crea.
//  2. Después se crea la propiedad con un id decidido aquí, así repetir el guardado nunca crea otra.
//  3. Al final se enlazan las fotos.
// `SaveSession` recuerda lo ya hecho: al volver a pulsar Guardar se continúa donde quedó.
import type { Property } from '@/types/property';
import { createProperty, savePropertyImages, updateProperty, uploadPropertyImage } from '@/lib/properties';

export type PhotoItem = File | { url: string; name?: string };

export interface SaveSession {
  id: string;
  /** La propiedad ya existe en la base de datos. */
  created: boolean;
  /** Fotos ya subidas → su URL y el id de su fila. */
  uploaded: Map<PhotoItem, { id: string; url: string }>;
}

export const newSaveSession = (existingId?: string): SaveSession => ({
  id: existingId ?? crypto.randomUUID(),
  created: !!existingId,
  uploaded: new Map(),
});

/** Alguna foto no subió; `created` dice si la propiedad ya existía antes. */
export class PhotosUploadError extends Error {
  constructor(public failed: number, public total: number, cause: string) {
    super(cause);
  }
}
/** La propiedad quedó guardada, pero sus fotos no se pudieron enlazar. */
export class PhotosLinkError extends Error {}

const ATTEMPTS = 3;
const PARALLEL = 3;
const UPLOAD_TIMEOUT_MS = 120_000;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const withTimeout = <T,>(p: Promise<T>, ms: number) => {
  let timer: ReturnType<typeof setTimeout>;
  return Promise.race([
    p,
    new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), ms); }),
  ]).finally(() => clearTimeout(timer));
};

async function retry<T>(fn: () => Promise<T>, retryMs: number): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (e) {
      if (attempt >= ATTEMPTS) throw e;
      await wait(retryMs * attempt);
    }
  }
}

async function toFile(item: PhotoItem): Promise<File> {
  if (item instanceof File) return item;
  const res = await fetch(item.url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const blob = await res.blob();
  return new File([blob], item.name || 'photo.jpg', { type: blob.type || 'image/jpeg' });
}

const isDuplicate = (message: string) => /duplicate key/i.test(message);

export async function savePropertyWithPhotos(
  session: SaveSession,
  payload: Partial<Property>,
  photos: PhotoItem[],
  { onProgress, retryMs = 1000 }: { onProgress?: (done: number, total: number) => void; retryMs?: number } = {},
): Promise<void> {
  // 1. Fotos
  const queue = photos.filter((p) => !session.uploaded.has(p));
  let done = photos.length - queue.length;
  let failed = 0;
  let lastError = '';
  if (photos.length) onProgress?.(done, photos.length);
  const worker = async () => {
    for (let item = queue.shift(); item; item = queue.shift()) {
      const current = item;
      try {
        const url = await retry(async () => {
          const file = await toFile(current);
          const result = await withTimeout(uploadPropertyImage(file, session.id), UPLOAD_TIMEOUT_MS);
          if (result.error || !result.url) throw new Error(result.error || 'upload');
          return result.url;
        }, retryMs);
        session.uploaded.set(current, { id: crypto.randomUUID(), url });
        onProgress?.(++done, photos.length);
      } catch (e) {
        failed++;
        lastError = (e as Error).message;
      }
    }
  };
  await Promise.all(Array.from({ length: PARALLEL }, worker));
  if (failed) throw new PhotosUploadError(failed, photos.length, lastError);

  // 2. Propiedad
  if (!session.created) {
    const result = await createProperty({ ...payload, id: session.id } as Parameters<typeof createProperty>[0]);
    // "Duplicate key" con nuestro propio id: se creó antes, pero se perdió la respuesta.
    if (result.error && !isDuplicate(result.error)) throw new Error(result.error);
    session.created = true;
    if (result.error) {
      const updated = await updateProperty(session.id, payload);
      if (updated.error) throw new Error(updated.error);
    }
  } else {
    const result = await updateProperty(session.id, payload);
    if (result.error) throw new Error(result.error);
  }

  // 3. Enlazar fotos, en el orden que ve el usuario
  if (!photos.length) return;
  const rows = photos.map((p) => session.uploaded.get(p)!);
  try {
    await retry(async () => {
      const result = await savePropertyImages(session.id, rows);
      if (result.error) throw new Error(result.error);
    }, retryMs);
  } catch (e) {
    throw new PhotosLinkError((e as Error).message);
  }
}
