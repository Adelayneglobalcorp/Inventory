import { useCallback, useEffect, useRef, useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import useEmblaCarousel from 'embla-carousel-react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react';
import { featuredPhotos } from '@/lib/publicProperty';
import { cn } from '@/lib/utils';
import { Reveal } from './Reveal';

/** Visor a pantalla completa: se desliza con el dedo, el ratón o las flechas del teclado. */
const Viewer = ({ photos, start }: { photos: string[]; start: number }) => {
  const { t } = useTranslation();
  const [viewport, embla] = useEmblaCarousel({ startIndex: start, duration: 28 });
  const [current, setCurrent] = useState(start);
  const [seen, setSeen] = useState(() => new Set([start]));
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => setCurrent(embla.selectedScrollSnap());
    embla.on('select', onSelect);
    return () => { embla.off('select', onSelect); };
  }, [embla]);

  useEffect(() => {
    setSeen((s) => new Set([...s, current - 1, current, current + 1, current + 2]));
    const el = strip.current;
    const thumb = el?.children[current] as HTMLElement | undefined;
    if (el && thumb) el.scrollTo({ left: thumb.offsetLeft - (el.clientWidth - thumb.clientWidth) / 2, behavior: 'smooth' });
  }, [current]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') embla?.scrollNext();
      if (e.key === 'ArrowLeft') embla?.scrollPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [embla]);

  const arrow = 'absolute top-1/2 hidden -translate-y-1/2 rounded-full bg-white/15 p-3.5 backdrop-blur-md transition hover:bg-white/30 disabled:opacity-0 md:block';
  return (
    <>
      {/* La misma foto, desenfocada, ilumina el fondo */}
      <img key={photos[current]} src={photos[current]} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-40 blur-3xl duration-700 animate-in fade-in" />
      <div className="absolute inset-0 bg-[#050c1a]/60" />

      <div className="relative flex items-center justify-between p-4 sm:p-6">
        <span className="rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-semibold tabular-nums backdrop-blur-md" aria-live="polite">{current + 1} / {photos.length}</span>
        <DialogPrimitive.Close aria-label={t('uiFixes.close')} className="rounded-full bg-white/15 p-3 backdrop-blur-md transition hover:bg-white/30"><X className="h-5 w-5" /></DialogPrimitive.Close>
      </div>

      <div className="relative min-h-0 flex-1">
        <div ref={viewport} className="h-full cursor-grab overflow-hidden active:cursor-grabbing">
          <div className="flex h-full touch-pan-y">
            {photos.map((url, i) => (
              <div key={url} className="flex h-full min-w-0 shrink-0 basis-full items-center justify-center px-3 sm:px-20">
                {seen.has(i) && (
                  <img src={url} alt={t('publicProperty.photo', { n: i + 1 })} draggable={false}
                    className={cn('max-h-full max-w-full select-none rounded-2xl object-contain shadow-2xl transition duration-500', i === current ? 'scale-100 opacity-100' : 'scale-90 opacity-40')} />
                )}
              </div>
            ))}
          </div>
        </div>
        <button type="button" onClick={() => embla?.scrollPrev()} disabled={current === 0} aria-label={t('uiFixes.carouselPrevious')} className={cn(arrow, 'left-5')}><ChevronLeft className="h-6 w-6" /></button>
        <button type="button" onClick={() => embla?.scrollNext()} disabled={current === photos.length - 1} aria-label={t('uiFixes.carouselNext')} className={cn(arrow, 'right-5')}><ChevronRight className="h-6 w-6" /></button>
      </div>

      <div ref={strip} className="pp-noscroll relative flex gap-2 overflow-x-auto px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-6">
        {photos.map((url, i) => (
          <button key={url} type="button" onClick={() => embla?.scrollTo(i)} aria-label={t('publicProperty.photo', { n: i + 1 })} aria-current={i === current}
            className={cn('h-14 shrink-0 overflow-hidden rounded-xl transition-all duration-300 first:ml-auto last:mr-auto', i === current ? 'w-20 ring-2 ring-white' : 'w-11 opacity-50 hover:opacity-90')}>
            <img src={url} alt="" loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </>
  );
};

/** Mosaico que siempre llena su espacio (1 a 6 fotos) y abre el visor con todas. */
export const PhotoGallery = ({ photos, open, onOpenChange, max }: { photos: string[]; /** Versión compacta: solo las primeras fotos en el mosaico. */ max?: number; open: number | null; onOpenChange: (index: number | null) => void }) => {
  const { t } = useTranslation();
  const tiles = max ? photos.slice(0, max).map((_, i) => i) : featuredPhotos(photos.length).mosaic;
  const close = useCallback((isOpen: boolean) => { if (!isOpen) onOpenChange(null); }, [onOpenChange]);
  return (
    <>
      <div className="pp-mosaic" data-n={tiles.length}>
        {tiles.map((index, i) => (
          <Reveal key={index} delay={(i % 3) * 90} className="min-w-0">
            <button type="button" onClick={() => onOpenChange(index)} aria-label={t('publicProperty.photo', { n: index + 1 })} className="pp-tile relative block h-full w-full overflow-hidden rounded-2xl bg-slate-200 sm:rounded-3xl">
              <img src={photos[index]} alt="" loading="lazy" className="h-full w-full object-cover" />
              {i === tiles.length - 1 && photos.length > tiles.length && (
                <span className="absolute inset-0 flex items-center flex-col justify-center gap-1.5 bg-[#071226]/55 px-3 text-center text-sm font-semibold sm:flex-row sm:gap-2 text-white backdrop-blur-[2px] sm:text-lg">
                  <Images className="h-5 w-5" />{t('publicProperty.allPhotos', { count: photos.length })}
                </span>
              )}
            </button>
          </Reveal>
        ))}
      </div>

      <DialogPrimitive.Root open={open !== null} onOpenChange={close}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Content aria-describedby={undefined} className="pp-zoom fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#050c1a] text-white outline-none">
            <DialogPrimitive.Title className="sr-only">{t('uiFixes.gallery')}</DialogPrimitive.Title>
            {open !== null && <Viewer photos={photos} start={open} />}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
};
