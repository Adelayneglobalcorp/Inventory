import { useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ChevronLeft, ChevronRight, Edit, FileText, Heart, MapPin, Trash2 } from 'lucide-react';
import type { Property } from '@/types/property';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { WhatsAppGlyph } from '@/components/icons/WhatsAppGlyph';
import { ShareWhatsAppButton } from '@/components/properties/ShareWhatsAppButton';
import { photosOf, STATUS_DOT } from '@/lib/propertyPhotos';
import { cn } from '@/lib/utils';

// Botón secundario: icono + texto corto. Todos comparten el ancho por igual, así nunca se cortan.
const action = 'flex h-14 w-full min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl px-0.5 text-[10px] font-semibold min-[360px]:text-[11px] leading-none transition duration-300 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 [&_svg]:h-[18px] [&_svg]:w-[18px]';
const neutral = 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.14] hover:text-white';
const chip = 'inline-flex h-8 items-center gap-2 rounded-full border-0 bg-[#071226]/65 px-3.5 text-xs font-semibold text-white backdrop-blur-md';

/** Fotos que se deslizan dentro de la tarjeta (hasta 6). Solo descarga las siguientes al tocarla. */
const CardPhotos = ({ photos, title, onOpen }: { photos: string[]; title: string; onOpen?: () => void }) => {
  const { t } = useTranslation();
  const strip = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [awake, setAwake] = useState(false);
  const shown = photos.slice(0, 6);
  const go = (step: number) => {
    const el = strip.current;
    el?.scrollTo({ left: (current + step) * el.clientWidth, behavior: 'smooth' });
  };
  const arrow = 'absolute top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0b1730] opacity-0 shadow-lg transition duration-300 hover:bg-white focus-visible:opacity-100 group-hover:opacity-100 disabled:!opacity-0 md:flex';
  return (
    <div className="relative h-full" onPointerEnter={() => setAwake(true)} onTouchStart={() => setAwake(true)}>
      <div
        ref={strip}
        onScroll={(e) => setCurrent(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="pp-noscroll flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
      >
        {shown.map((url, i) => (
          <button key={url} type="button" onClick={onOpen} tabIndex={i === 0 ? 0 : -1} aria-label={title} className="h-full w-full shrink-0 snap-center overflow-hidden bg-white/5">
            {(i === 0 || awake) && <img src={url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-[1.04]" />}
          </button>
        ))}
      </div>
      {shown.length > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} disabled={current === 0} aria-label={t('uiFixes.carouselPrevious')} className={cn(arrow, 'left-3')}><ChevronLeft className="h-5 w-5" /></button>
          <button type="button" onClick={() => go(1)} disabled={current === shown.length - 1} aria-label={t('uiFixes.carouselNext')} className={cn(arrow, 'right-3')}><ChevronRight className="h-5 w-5" /></button>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {shown.map((url, i) => <span key={url} className={cn('h-1.5 rounded-full bg-white shadow transition-all duration-300', i === current ? 'w-5' : 'w-1.5 opacity-60')} />)}
          </div>
        </>
      )}
    </div>
  );
};

interface InventoryCardProps {
  property: Property;
  /** Muestra editar, eliminar y el cambio de estado. */
  admin?: boolean;
  canShowInterest?: boolean;
  interested?: boolean;
  interestLoading?: boolean;
  pdfLoading?: boolean;
  onView?: () => void;
  onSharePdf?: () => void;
  onToggleInterest?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onStatusChange?: (status: string) => void;
}

export const InventoryCard = ({
  property, admin = false, canShowInterest = false, interested = false, interestLoading = false, pdfLoading = false,
  onView, onSharePdf, onToggleInterest, onEdit, onDelete, onStatusChange,
}: InventoryCardProps) => {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage === 'es' ? 'es' : 'en';
  const money = (n: number) =>
    new Intl.NumberFormat(lang === 'es' ? 'es-US' : 'en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
  const statusText: Record<string, string> = {
    available: t('properties.list.status.available'), on_sale: t('properties.list.status.onSale'), sold: t('properties.list.status.sold'),
  };
  const dot = <span className={cn('h-2 w-2 shrink-0 rounded-full', STATUS_DOT[property.status])} />;
  const spec = (value: ReactNode, label: string) => (
    <span className="whitespace-nowrap"><b className="font-semibold text-white">{value ?? '—'}</b> {label}</span>
  );

  return (
    <article id={`property-card-${property.id}`} className="glass group flex h-full min-w-0 flex-col rounded-[1.75rem] p-2 transition duration-500 [transition-timing-function:var(--pp-ease)] hover:-translate-y-1.5 hover:border-white/20">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[1.35rem]">
        <CardPhotos photos={photosOf(property)} title={property.title} onOpen={onView} />
        <div className="absolute left-3 top-3">
          {admin ? (
            <Select value={property.status} onValueChange={onStatusChange}>
              <SelectTrigger aria-label={t('properties.list.filters.status')} className={cn(chip, 'w-auto focus:ring-0 [&>span]:flex [&>span]:items-center [&>span]:gap-2')}>
                {dot}<SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(statusText).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
              </SelectContent>
            </Select>
          ) : (
            <span className={chip}>{dot}{statusText[property.status] ?? property.status}</span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 px-3 pb-2 pt-4 sm:px-3.5">
        <div className="space-y-2">
          <p className="font-[Montserrat] text-[1.75rem] font-bold leading-none tracking-[-.035em] text-white">{money(property.price)}</p>
          <h3 className="line-clamp-2 break-words text-base font-semibold leading-snug">{property.title}</h3>
          <p className="flex items-start gap-1.5 text-[13px] text-muted-foreground">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span className="line-clamp-2 min-w-0">{property.address}, {property.city}</span>
          </p>
        </div>

        <p className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
          {spec(property.bedrooms, t('properties.list.bed'))}
          {spec(property.bathrooms, t('properties.list.bath'))}
          {spec(property.sqft?.toLocaleString('en-US'), 'ft²')}
        </p>

        <div className="mt-auto space-y-3">
          <dl className="grid grid-cols-2 gap-3 border-t border-white/[0.08] pt-3.5 text-[15px] font-semibold">
            <div className="min-w-0">
              <dt className="text-xs font-medium text-muted-foreground">ARV</dt>
              <dd className="mt-0.5 text-gold-300">{property.arv ? money(property.arv) : t('properties.list.toConfirm')}</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs font-medium text-muted-foreground">{t('properties.list.labels.rent')}</dt>
              <dd className="mt-0.5 text-emerald-300">{property.monthly_rent ? money(property.monthly_rent) : t('properties.list.toConfirm')}</dd>
            </div>
          </dl>
          <button type="button" onClick={onView} className="gold-gradient flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold text-primary-foreground transition duration-300 hover:brightness-110 active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            {t('properties.list.actions.view')}<ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
          <div className="grid auto-cols-fr grid-flow-col gap-1.5">
            <ShareWhatsAppButton property={property} className={cn(action, 'bg-[#1FA855]/15 text-emerald-300 hover:bg-[#1FA855] hover:text-white')}>
              <WhatsAppGlyph /> <span>WhatsApp</span>
            </ShareWhatsAppButton>
            <button type="button" onClick={onSharePdf} disabled={pdfLoading} aria-label={t('properties.list.actions.share')} title={t('properties.list.actions.share')} className={cn(action, neutral)}>
              <FileText className={pdfLoading ? 'animate-pulse' : ''} /> <span>PDF</span>
            </button>
            {canShowInterest && (
              <button
                type="button"
                onClick={onToggleInterest}
                disabled={interestLoading}
                aria-pressed={interested}
                aria-label={interested ? t('properties.list.actions.removeInterest') : t('properties.list.actions.interest')}
                title={interested ? t('properties.list.actions.removeInterest') : t('properties.list.actions.interest')}
                className={cn(action, interested ? 'bg-red-500/20 text-red-300' : neutral)}
              >
                <Heart className={interested ? 'fill-current' : ''} /> <span>{t('properties.list.actions.interestShort')}</span>
              </button>
            )}
            {admin && (
              <>
                <button type="button" onClick={onEdit} className={cn(action, neutral)}>
                  <Edit /> <span>{t('properties.list.actions.edit')}</span>
                </button>
                <button type="button" onClick={onDelete} className={cn(action, 'bg-red-500/10 text-red-300 hover:bg-red-600 hover:text-white')}>
                  <Trash2 /> <span>{t('properties.list.actions.delete')}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
