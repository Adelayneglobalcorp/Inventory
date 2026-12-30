import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  createProperty: vi.fn(), updateProperty: vi.fn(), uploadPropertyImage: vi.fn(), savePropertyImages: vi.fn(),
}));
vi.mock('@/lib/properties', () => db);

import { PhotosLinkError, PhotosUploadError, newSaveSession, savePropertyWithPhotos } from './savePropertyWithPhotos';

const photo = (n: number) => new File(['x'], `${n}.jpg`, { type: 'image/jpeg' });
const photos = Array.from({ length: 8 }, (_, i) => photo(i));
const opts = { retryMs: 0 };

beforeEach(() => {
  vi.resetAllMocks();
  db.uploadPropertyImage.mockImplementation(async (f: File) => ({ url: `u/${f.name}`, error: null }));
  db.createProperty.mockResolvedValue({ data: {}, error: null });
  db.updateProperty.mockResolvedValue({ data: {}, error: null });
  db.savePropertyImages.mockResolvedValue({ error: null });
});

describe('savePropertyWithPhotos', () => {
  it('sube todas las fotos antes de crear la propiedad y conserva el orden', async () => {
    db.uploadPropertyImage.mockImplementation(async (f: File) => {
      expect(db.createProperty).not.toHaveBeenCalled();
      await new Promise((r) => setTimeout(r, f.name === '0.jpg' ? 15 : 1));
      return { url: `u/${f.name}`, error: null };
    });
    const s = newSaveSession();
    await savePropertyWithPhotos(s, { title: 'A' }, photos, opts);
    expect(db.createProperty).toHaveBeenCalledWith({ title: 'A', id: s.id });
    expect(db.savePropertyImages.mock.calls[0][1].map((r: { url: string }) => r.url)).toEqual(photos.map((p) => `u/${p.name}`));
  });

  it('un corte breve se recupera solo', async () => {
    db.uploadPropertyImage.mockResolvedValueOnce({ url: null, error: 'Failed to fetch' });
    await savePropertyWithPhotos(newSaveSession(), {}, photos, opts);
    expect(db.createProperty).toHaveBeenCalledTimes(1);
  });

  it('si una foto no sube no crea la propiedad, y al reintentar solo sube la que faltaba', async () => {
    const ok = db.uploadPropertyImage.getMockImplementation()!;
    db.uploadPropertyImage.mockImplementation(async (f: File) => f.name === '5.jpg' ? { url: null, error: 'Failed to fetch' } : ok(f));
    const s = newSaveSession();
    await expect(savePropertyWithPhotos(s, {}, photos, opts)).rejects.toMatchObject({ failed: 1, total: 8 });
    await expect(savePropertyWithPhotos(s, {}, photos, opts)).rejects.toBeInstanceOf(PhotosUploadError);
    expect(db.createProperty).not.toHaveBeenCalled();
    db.uploadPropertyImage.mockReset().mockImplementation(ok);
    await savePropertyWithPhotos(s, {}, photos, opts);
    expect(db.uploadPropertyImage).toHaveBeenCalledTimes(1);
    expect(db.createProperty).toHaveBeenCalledTimes(1);
  });

  it('si falla el enlace de fotos, reintentar actualiza la misma propiedad en vez de crear otra', async () => {
    db.savePropertyImages.mockResolvedValue({ error: 'Failed to fetch' });
    const s = newSaveSession();
    await expect(savePropertyWithPhotos(s, {}, photos, opts)).rejects.toBeInstanceOf(PhotosLinkError);
    db.savePropertyImages.mockResolvedValue({ error: null });
    await savePropertyWithPhotos(s, {}, photos, opts);
    expect(db.createProperty).toHaveBeenCalledTimes(1);
    expect(db.updateProperty).toHaveBeenCalledWith(s.id, {});
    const ids = db.savePropertyImages.mock.calls.map((c) => c[1].map((r: { id: string }) => r.id).join());
    expect(new Set(ids).size).toBe(1);
  });

  it('si se creó pero se perdió la respuesta, reintentar no la duplica', async () => {
    db.createProperty.mockResolvedValueOnce({ data: null, error: 'Failed to fetch' })
      .mockResolvedValueOnce({ data: null, error: 'duplicate key value violates unique constraint "properties_pkey"' });
    const s = newSaveSession();
    await expect(savePropertyWithPhotos(s, {}, photos, opts)).rejects.toThrow('Failed to fetch');
    await savePropertyWithPhotos(s, {}, photos, opts);
    expect(db.createProperty.mock.calls[0][0].id).toBe(db.createProperty.mock.calls[1][0].id);
    expect(db.savePropertyImages).toHaveBeenCalledTimes(1);
  });

  it('editar una propiedad existente la actualiza y no crea nada', async () => {
    await savePropertyWithPhotos(newSaveSession('p1'), { title: 'B' }, [], opts);
    expect(db.updateProperty).toHaveBeenCalledWith('p1', { title: 'B' });
    expect(db.createProperty).not.toHaveBeenCalled();
    expect(db.savePropertyImages).not.toHaveBeenCalled();
  });
});
