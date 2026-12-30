// Página pública de una propiedad: solo vista, para personas sin acceso a la app.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Bath, BedDouble, CircleDollarSign, Images, Ruler, type LucideIcon } from 'lucide-react';
import { LangPill } from '@/components/auth/AuthUI';
import { Button } from '@/components/ui/button';
import { WhatsAppGlyph } from '@/components/icons/WhatsAppGlyph';
import { ContactSection, useContactLinks } from '@/components/public/ContactSection';
import { HeroImages, HeroProgress, useHeroSlides } from '@/components/public/HeroSlideshow';
import { PhotoGallery } from '@/components/public/PhotoGallery';
import { Reveal } from '@/components/public/Reveal';
import { FIGURES_DISCLAIMER } from '@/lib/disclaimer';
import i18nInstance from '@/lib/i18n';
import { getSharedContact, type PublicContact } from '@/lib/shareContact';
import { expandRef, featuredPhotos, getPublicProperty, publicPropertyUrl, zoneOf, type PublicProperty as PublicPropertyData } from '@/lib/publicProperty';
import { cn } from '@/lib/utils';

const TYPE_KEY: Record<string, string> = {
  'single family': 'uiFixes.typeSingleFamily', 'multi family': 'uiFixes.typeMultiFamily', multifamily: 'uiFixes.typeMultiFamily',
  condo: 'uiFixes.typeCondo', townhouse: 'uiFixes.typeTownhouse',
};

const Listing = ({ property, contact, shareRef }: { property: PublicPropertyData; contact: PublicContact | null; shareRef?: string }) => {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage === 'es' ? 'es' : 'en';
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const zone = zoneOf(property);
  const photos = property.photos.length ? property.photos : ['/inventory-bg.png'];
  const heroPhotos = featuredPhotos(photos.length).hero.map((i) => photos[i]);
  const slides = useHeroSlides(heroPhotos.length);
  const [viewer, setViewer] = useState<number | null>(null);
  const links = useContactLinks(contact, zone, publicPropertyUrl(property, lang, shareRef));

  // Barra flotante: visible entre la portada y la sección de contacto
  const contactRef = useRef<HTMLDivElement>(null);
  const [barVisible, setBarVisible] = useState(false);
  useEffect(() => {
    if (!contactRef.current) return;
    const update = () => {
      const contactTop = contactRef.current?.getBoundingClientRect().top ?? 0;
      setBarVisible(window.scrollY > window.innerHeight * 0.6 && contactTop > window.innerHeight * 0.75);
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, []);

  const price = `$${Number(property.price).toLocaleString('en-US')}`;
  const typeKey = TYPE_KEY[(property.property_type ?? '').trim().toLowerCase().replace(/-/g, ' ')];
  const type = typeKey ? t(typeKey) : property.property_type;
  const status = { available: t('properties.list.status.available'), on_sale: t('properties.list.status.onSale'), sold: t('properties.list.status.sold') }[property.status];
  const stats = [
    property.bedrooms != null && { icon: BedDouble, value: String(property.bedrooms), label: t('properties.list.beds') },
    property.bathrooms != null && { icon: Bath, value: String(property.bathrooms), label: t('properties.list.baths') },
    !!property.sqft && { icon: Ruler, value: property.sqft.toLocaleString('en-US'), label: t('publicProperty.sqft') },
    !!property.sqft && { icon: CircleDollarSign, value: `$${Math.round(property.price / property.sqft).toLocaleString('en-US')}`, label: t('publicProperty.perSqft') },
  ].filter(Boolean) as { icon: LucideIcon; value: string; label: string }[];

  return (
    <>
      <section className={cn('sticky top-0 h-[88svh] min-h-[540px] overflow-hidden', slides.paused && 'pp-paused')}>
        <div className="pp-hero-inner absolute inset-0 overflow-hidden">
          <HeroImages photos={heroPhotos} slides={slides} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071226] via-[#071226]/25 via-55% to-[#071226]/55" />
          <header className="absolute inset-x-0 top-0 z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8 sm:py-6">
            <img src="/global360-dark.png" alt="Global 360" className="h-14 w-auto drop-shadow-lg sm:h-16" />
            {/* El enlace sigue al idioma elegido, para que no se pierda al recargar o copiarlo */}
            <LangPill onChange={(l) => navigate(pathname.replace(/^\/p\/[^/]+/, `/p/${l}`), { replace: true })} />
          </header>
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-5 pb-14 sm:px-8 sm:pb-20">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div className="pp-rise min-w-0">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-semibold backdrop-blur-md">
                  <span className={cn('h-2 w-2 rounded-full', property.status === 'available' ? 'bg-emerald-400' : property.status === 'sold' ? 'bg-red-400' : 'bg-amber-400')} />{status}
                </span>
                <h1 className="mt-4 break-words font-[Montserrat] text-[clamp(2.6rem,9vw,6rem)] font-bold leading-[.95] tracking-[-.04em]">{property.city}</h1>
                <p className="mt-3 text-base text-white/85 sm:text-xl">{[type, [property.state, property.zip_code].filter(Boolean).join(' ')].filter(Boolean).join(' · ')}</p>
              </div>
              <div className="pp-rise shrink-0 md:text-right" style={{ animationDelay: '.15s' }}>
                <p className="font-[Montserrat] text-4xl font-bold tracking-[-.03em] sm:text-5xl">{price}</p>
                <button type="button" onClick={() => setViewer(0)} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-[#0b1730] transition hover:bg-white/90 active:scale-95">
                  <Images className="h-4 w-4" />{t('publicProperty.allPhotos', { count: photos.length })}
                </button>
              </div>
            </div>
            <div className="mt-4"><HeroProgress count={heroPhotos.length} slides={slides} /></div>
          </div>
        </div>
      </section>

      <main className="relative z-10 -mt-8 rounded-t-[2rem] bg-[var(--pp-paper)] text-[var(--pp-ink)] shadow-[0_-24px_60px_rgba(7,18,38,.35)] sm:rounded-t-[3rem]">
        <div className="mx-auto max-w-7xl space-y-14 px-4 pb-8 pt-12 sm:space-y-20 sm:px-8 sm:pt-20">
          {stats.length > 0 && (
            <Reveal>
              <dl className="pp-stats" data-n={stats.length}>
                {stats.map(({ icon: Icon, value, label }, i) => (
                  <div key={label} className="pp-stat">
                    <span aria-hidden className="pp-stat-icon" style={{ animationDelay: `${200 + i * 110}ms` }}><Icon strokeWidth={1.75} /></span>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          )}

          <PhotoGallery photos={photos} open={viewer} onOpenChange={setViewer} />

          <div ref={contactRef}><Reveal><ContactSection contact={contact} links={links} backdrop={photos[0]} /></Reveal></div>

          <footer className="flex flex-col gap-3 border-t border-slate-300/70 pt-6 text-xs leading-relaxed text-slate-600 sm:flex-row sm:items-start sm:justify-between sm:gap-10">
            <p className="max-w-2xl">{FIGURES_DISCLAIMER[lang].short}</p>
            <p className="shrink-0 font-semibold">Global 360 · Adelayne Global Corp</p>
          </footer>
        </div>
      </main>

      <div aria-hidden={!barVisible} className={cn('fixed inset-x-3 bottom-[max(.75rem,env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-lg items-center justify-between gap-3 rounded-[1.6rem] border border-white/15 bg-[#071226]/85 p-2.5 pl-5 text-white shadow-2xl backdrop-blur-xl transition duration-500', barVisible ? 'translate-y-0 opacity-100' : 'invisible translate-y-24 opacity-0')}>
        <div className="min-w-0">
          <p className="font-[Montserrat] text-lg font-bold leading-tight tracking-tight">{price}</p>
          <p className="truncate text-xs text-white/75">{contact?.name ?? zone}</p>
        </div>
        {links ? (
          <a href={(links.whatsapp ?? links.mail)!} target={links.whatsapp ? '_blank' : undefined} rel="noopener noreferrer" className="flex min-h-12 shrink-0 items-center gap-2 rounded-2xl bg-[#1FA855] px-5 text-sm font-bold transition active:scale-95">
            {links.whatsapp && <WhatsAppGlyph className="h-5 w-5" />}{t('publicProperty.contactCta')}
          </a>
        ) : (
          <Link to="/login" className="gold-gradient flex min-h-12 shrink-0 items-center gap-2 rounded-2xl px-5 text-sm font-bold text-[#0b1730]">{t('publicProperty.access')}<ArrowRight className="h-4 w-4" /></Link>
        )}
      </div>
    </>
  );
};

const PublicProperty = () => {
  const { id = '', lang: linkLang, ref: refCode = '' } = useParams();
  const { t } = useTranslation();
  const [property, setProperty] = useState<PublicPropertyData | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');
  const [contact, setContact] = useState<PublicContact | null>(null);

  // Idioma en que se compartió el enlace; la persona puede cambiarlo arriba.
  const ref = expandRef(refCode);
  // Con la instancia global: la de useTranslation cambia con cada idioma y volvería a imponer el del enlace.
  useEffect(() => {
    if (linkLang === 'es' || linkLang === 'en') void i18nInstance.changeLanguage(linkLang);
  }, [linkLang]);

  // Los enlaces se comparten en privado: que no aparezcan en buscadores.
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  const load = useCallback(async () => {
    setState('loading');
    try {
      const [data, sharedBy] = await Promise.all([
        getPublicProperty(id),
        // Sin contacto (o si no carga) la página igual funciona: ofrece solicitar acceso.
        ref ? getSharedContact(ref).catch(() => null) : null,
      ]);
      setProperty(data);
      setContact(sharedBy);
      setState(data ? 'ready' : 'missing');
    } catch {
      setState('error');
    }
  }, [id, ref]);
  useEffect(() => { void load(); }, [load]);

  return (
    <div className="pp min-h-screen bg-[var(--pp-night)] text-white">
      {state === 'ready' && property ? (
        <Listing key={property.id} property={property} contact={contact} shareRef={ref ?? undefined} />
      ) : (
        <div className="flex min-h-svh flex-col items-center justify-center gap-6 px-6 text-center">
          <img src="/global360-dark.png" alt="Global 360" className={cn('h-20 w-auto', state === 'loading' && 'animate-pulse')} />
          {state === 'loading' && <p className="sr-only">{t('publicProperty.loading')}</p>}
          {state === 'missing' && (
            <div>
              <h1 className="font-[Montserrat] text-2xl font-bold tracking-tight">{t('publicProperty.notFound')}</h1>
              <p className="mt-2 text-white/75">{t('publicProperty.notFoundText')}</p>
            </div>
          )}
          {state === 'error' && (
            <div className="max-w-md">
              <h1 className="text-xl font-semibold">{t('publicProperty.error')}</h1>
              <Button className="gold-gradient mt-6 h-12 rounded-full px-8 font-bold text-[#0b1730]" onClick={() => void load()}>{t('publicProperty.retry')}</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PublicProperty;
