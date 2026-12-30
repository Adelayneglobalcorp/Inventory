import { useEffect, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Pause, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import './publicProperty.css';

const SECONDS = 6;

/** Fotos de portada a pantalla completa, con avance automático y barras de progreso. */
export const useHeroSlides = (count: number) => {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  useEffect(() => {
    if (paused || count < 2) return;
    const timer = window.setTimeout(() => setActive((i) => (i + 1) % count), SECONDS * 1000);
    return () => window.clearTimeout(timer);
  }, [active, paused, count]);
  return { active, setActive, paused, setPaused };
};

type Slides = ReturnType<typeof useHeroSlides>;

export const HeroImages = ({ photos, slides }: { photos: string[]; slides: Slides }) => {
  // Se carga la foto actual y la siguiente; las ya vistas se quedan.
  const [loaded, setLoaded] = useState(1);
  useEffect(() => { setLoaded((n) => Math.max(n, slides.active + 2)); }, [slides.active]);
  return (
    <div className="absolute inset-0">
      {photos.map((url, i) => (
        <div key={url} className="pp-slide absolute inset-0" data-active={i === slides.active} aria-hidden="true">
          {i < loaded && <img src={url} alt="" />}
        </div>
      ))}
    </div>
  );
};

export const HeroProgress = ({ count, slides }: { count: number; slides: Slides }) => {
  const { t } = useTranslation();
  const { active, setActive, paused, setPaused } = slides;
  if (count < 2) return null;
  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-1 gap-1.5">
        {Array.from({ length: count }, (_, i) => (
          <button key={i} type="button" onClick={() => setActive(i)} aria-label={t('publicProperty.photo', { n: i + 1 })} aria-current={i === active} className="flex-1 py-3">
            <span
              key={i === active ? `on-${active}` : 'off'}
              data-state={i < active ? 'done' : i === active ? 'active' : 'next'}
              style={{ '--pp-time': `${SECONDS}s` } as CSSProperties}
              className="pp-bar block h-[3px] overflow-hidden rounded-full bg-white/30"
            ><span /></span>
          </button>
        ))}
      </div>
      <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? t('publicProperty.play') : t('publicProperty.pause')} className={cn('rounded-full bg-white/15 p-2.5 text-white backdrop-blur-md transition-colors hover:bg-white/30')}>
        {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
      </button>
    </div>
  );
};
