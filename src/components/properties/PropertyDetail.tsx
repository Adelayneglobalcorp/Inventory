import type { Property } from '@/types/property';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { FileText, Heart, MapPin } from 'lucide-react';
import { PhotoGallery } from '@/components/public/PhotoGallery';
import { photosOf, STATUS_DOT } from '@/lib/propertyPhotos';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { usePdfShare } from '@/hooks/usePdfShare';
import { addInterest, checkUserInterest, removeInterestByUserAndProperty } from '@/lib/interests';
import { notifyLeadConnectorPropertyInterest } from '@/lib/propertyInterestWebhook';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { WhatsAppGlyph } from '@/components/icons/WhatsAppGlyph';
import { ShareWhatsAppButton } from '@/components/properties/ShareWhatsAppButton';
import { FiguresDisclaimer } from '@/components/properties/FiguresDisclaimer';

interface PropertyDetailProps {
  property: Property | null;
  open: boolean;
  onClose: () => void;
  id?: string;
  pureContent?: boolean;
}

const PropertyDetail = ({ property, open, onClose, id, pureContent = false }: PropertyDetailProps) => {
  const { t, i18n } = useTranslation();
  const fmt = (n: number) =>
    new Intl.NumberFormat(i18n.resolvedLanguage === 'es' ? 'es-US' : 'en-US', {
      style: 'currency', currency: 'USD', maximumFractionDigits: 0,
    }).format(n);
  const [viewer, setViewer] = useState<number | null>(null);
  const [isAddingInterest, setIsAddingInterest] = useState(false);
  const { shareProperty, isGenerating } = usePdfShare();
  const [hasInterest, setHasInterest] = useState(false);
  const { user } = useAuth();

  // Cargar estado del interés cuando se abre el modal
  useEffect(() => {
    if ((open || pureContent) && property) {
      const checkInterestStatus = async () => {
        if (!property || !user || user.role === 'admin') return;

        try {
          const { error, data } = await checkUserInterest(property.id, user.id);
          if (!error) {
            setHasInterest(!!data);
          } else {
            setHasInterest(false);
          }
        } catch (err) {
          console.error('❌ Exception checking interest status:', err);
          setHasInterest(false);
        }
      };

      checkInterestStatus();
    }
  }, [open, pureContent, property, user]);

  // Retornar null si no hay propiedad, pero después de todos los hooks
  if (!property) return null;

  // Manejar agregar/quitar interés (toggle)
  const handleToggleInterest = async () => {
    if (!property || !user || user.role === 'admin') {
      toast.error(t('dashboard.adminNoInterest'));
      return;
    }

    setIsAddingInterest(true);

    try {
      if (hasInterest) {
        // Quitar interés
        const { error } = await removeInterestByUserAndProperty(user.id, property.id);
        if (error) {
          toast.error(t('dashboard.errorRemoveInterest') + error.message);
        } else {
          toast.success(t('properties.list.messages.interestRemoved'));
          setHasInterest(false);
        }
      } else {
        // Agregar interés
        const { error } = await addInterest(property.id, user.id, t('dashboard.interestedInProperty'));
        if (error) {
          if (error.message.includes('Ya has mostrado interés')) {
            toast.error(t('dashboard.alreadyInterested'));
            setHasInterest(true); // Sincronizar el estado local
          } else {
            toast.error(t('dashboard.errorAddInterest') + error.message);
          }
        } else {
          toast.success(t('properties.list.messages.interestAdded'));
          setHasInterest(true);
          void notifyLeadConnectorPropertyInterest(property, user);
        }
      }
    } catch (err) {
      console.error('❌ Exception toggling interest:', err);
      toast.error(t('dashboard.errorAddInterest'));
    } finally {
      setIsAddingInterest(false);
    }
  };

  const statusLabel = { available: t('properties.list.status.available'), on_sale: t('properties.list.status.onSale'), sold: t('properties.list.status.sold') }[property.status];
  const pending = t('properties.list.toConfirm');
  const photos = photosOf(property);
  const specs = [
    { value: property.bedrooms ?? '—', label: t('properties.list.beds') },
    { value: property.bathrooms ?? '—', label: t('properties.list.baths') },
    { value: property.sqft ? property.sqft.toLocaleString('en-US') : '—', label: t('publicProperty.sqft') },
    { value: property.year_built || '—', label: t('uiFixes.yearBuilt') },
  ];
  const figures = [
    { label: t('properties.list.arv'), value: property.arv ? fmt(property.arv) : pending, tone: 'text-gold-300' },
    { label: t('properties.list.labels.rent'), value: property.monthly_rent ? fmt(property.monthly_rent) : pending, tone: 'text-emerald-300' },
    ...(property.sqft ? [{ label: t('publicProperty.perSqft'), value: fmt(property.price / property.sqft), tone: 'text-white' }] : []),
  ];
  const cta = 'flex h-14 w-full min-w-0 items-center justify-center gap-2.5 rounded-2xl px-3 text-[15px] font-bold transition duration-300 active:scale-[.98] disabled:opacity-60 [&_svg]:h-5 [&_svg]:w-5 [&_svg]:shrink-0';

  const Content = (
    <div className="pp" id={id || `property-detail-${property.id}`}>
      <div className="p-2 sm:p-4">
        <PhotoGallery key={property.id} photos={photos} max={photos.length >= 3 ? 3 : photos.length} open={viewer} onOpenChange={setViewer} />
      </div>

      <div className="grid gap-8 px-5 pb-8 pt-4 sm:px-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12 lg:pb-10">
        <div className="min-w-0 space-y-9">
          <header>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/[0.08] px-3.5 py-1.5 text-sm font-semibold"><span className={cn('h-2 w-2 rounded-full', STATUS_DOT[property.status])} />{statusLabel}</p>
            <h2 className="mt-4 break-words font-[Montserrat] text-3xl font-bold leading-[1.05] tracking-[-.035em] sm:text-[2.6rem]">{property.title}</h2>
            <p className="mt-3 font-[Montserrat] text-4xl font-bold tracking-[-.04em] text-gold-300 lg:hidden">{fmt(property.price)}</p>
            <p className="mt-3 flex items-start gap-2 text-muted-foreground sm:text-lg"><MapPin className="mt-1 h-4 w-4 shrink-0" /><span className="min-w-0">{property.address}, {property.city}, {property.state} {property.zip_code}{property.property_type ? ` · ${property.property_type}` : ''}</span></p>
          </header>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-4">
            {specs.map((s) => (
              <div key={s.label} className="flex min-w-0 flex-col-reverse justify-end">
                <dt className="mt-1.5 text-sm text-muted-foreground">{s.label}</dt>
                <dd className="font-[Montserrat] text-4xl font-bold leading-none tracking-[-.04em]">{s.value}</dd>
              </div>
            ))}
          </dl>

          {property.description && (
            <div>
              <h3 className="text-xl font-bold tracking-tight">{t('admin.properties.form.fields.description')}</h3>
              <p className="mt-3 max-w-[65ch] whitespace-pre-wrap break-words leading-relaxed text-slate-300">{property.description}</p>
            </div>
          )}
        </div>

        <aside className="glass h-fit rounded-[1.75rem] p-5 sm:p-6 lg:sticky lg:top-6">
          <p className="mb-5 hidden font-[Montserrat] text-4xl font-bold tracking-[-.04em] lg:block">{fmt(property.price)}</p>
          <dl className="divide-y divide-white/[0.08] border-b border-white/[0.08] lg:border-t">
            {figures.map((f) => (
              <div key={f.label} className="flex items-center justify-between gap-4 py-3.5"><dt className="text-sm text-muted-foreground">{f.label}</dt><dd className={cn('text-right font-semibold', f.tone)}>{f.value}</dd></div>
            ))}
          </dl>
          <div className="mt-5 grid gap-2.5">
            {/* Interés: solo para usuarios y propiedades disponibles */}
            {user && user.role !== 'admin' && property.status === 'available' && (
              <button type="button" className={cn(cta, hasInterest ? 'bg-white/[0.08] hover:bg-white/[0.14]' : 'gold-gradient text-primary-foreground hover:brightness-110')} onClick={handleToggleInterest} disabled={isAddingInterest} aria-pressed={hasInterest}>
                <Heart className={hasInterest ? 'fill-red-500 text-red-500' : ''} />{hasInterest ? t('properties.list.actions.removeInterest') : t('properties.list.actions.interest')}
              </button>
            )}
            {/* WhatsApp: enlace público con datos generales, sin la dirección */}
            <ShareWhatsAppButton property={property} className={cn(cta, 'bg-[#178a45] text-white hover:bg-[#1b9a4e]')}>
              <WhatsAppGlyph />{t('publicProperty.shareWhatsApp')}
            </ShareWhatsAppButton>
            <button type="button" className={cn(cta, 'bg-white/[0.08] hover:bg-white/[0.14]')} onClick={() => void shareProperty(property)} disabled={isGenerating}>
              <FileText className={isGenerating ? 'animate-pulse' : ''} />{isGenerating ? t('properties.list.actions.sharing') : t('properties.list.actions.share')}
            </button>
          </div>
        </aside>
        <div className="lg:col-span-2"><FiguresDisclaimer /></div>
      </div>
    </div>
  );

  if (pureContent) {
    return Content;
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent aria-describedby={undefined} className="block h-dvh max-h-dvh w-screen max-w-6xl gap-0 overflow-y-auto overscroll-contain border-white/10 bg-background p-0 shadow-2xl sm:h-auto sm:max-h-[92dvh] sm:w-[95vw] sm:rounded-[2rem] [&>button:last-child]:fixed [&>button:last-child]:right-4 [&>button:last-child]:top-4 [&>button:last-child]:z-20 [&>button:last-child]:rounded-full [&>button:last-child]:!bg-[#071226]/80 [&>button:last-child]:p-3 [&>button:last-child]:!text-white [&>button:last-child]:opacity-100 sm:[&>button:last-child]:right-7 sm:[&>button:last-child]:top-7">
        <DialogTitle className="sr-only">{property.title}</DialogTitle>
        {Content}
      </DialogContent>
    </Dialog >
  );
};

export default PropertyDetail;
