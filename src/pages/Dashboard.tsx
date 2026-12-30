import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getProperties } from '@/lib/properties';
import PropertyDetail from '@/components/properties/PropertyDetail';
import { ArrowRight, Building2, Calculator, ClipboardList, FolderKanban, HandCoins, Heart } from 'lucide-react';
import { CountUp } from '@/components/CountUp';
import { HeroImages, HeroProgress, useHeroSlides } from '@/components/public/HeroSlideshow';
import { Reveal } from '@/components/public/Reveal';
import { photosOf, STATUS_DOT } from '@/lib/propertyPhotos';
import { cn } from '@/lib/utils';
import { addInterest, checkUserInterest, removeInterestByUserAndProperty, getUserInterests } from '@/lib/interests';
import { notifyLeadConnectorPropertyInterest } from '@/lib/propertyInterestWebhook';
import type { Property } from '@/types/property';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { usePortalContent } from '@/lib/portalContent';

const Dashboard = () => {
  const { t, i18n } = useTranslation();
  const portal = usePortalContent('dashboard', i18n.language.startsWith('en') ? 'en' : 'es');
  const { user, role, loading: authLoading } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [userInterests, setUserInterests] = useState<Set<string>>(new Set());
  const [loadingInterests, setLoadingInterests] = useState<Set<string>>(new Set());

  console.log('🔍 Dashboard - User:', user?.email);
  console.log('🔍 Dashboard - Role:', role);
  console.log('🔍 Dashboard - Auth loading:', authLoading);
  console.log('🔍 Dashboard - Role === admin:', role === 'admin');

  const handleViewProperty = (property: Property) => {
    console.log('🔍 Dashboard: Viewing property:', property);
    setSelectedProperty(property);
  };

  // Cargar intereses del usuario
  const loadUserInterests = async () => {
    if (!user || user.role === 'admin') return;

    try {
      const { error, data } = await getUserInterests(user.id);
      if (!error && data) {
        const interestIds = new Set(data.map(interest => interest.property_id));
        setUserInterests(interestIds);
      }
    } catch (err) {
      console.error('❌ Error loading user interests:', err);
    }
  };

  // Manejar agregar/quitar interés (toggle)
  const handleToggleInterest = async (property: Property) => {
    if (!user || user.role === 'admin') {
      toast.error(t('dashboard.adminNoInterest')); // Note: need to add this key or use a default
      return;
    }

    setLoadingInterests(prev => new Set(prev).add(property.id));

    try {
      if (userInterests.has(property.id)) {
        // Quitar interés
        const { error } = await removeInterestByUserAndProperty(user.id, property.id);
        if (error) {
          toast.error(t('dashboard.errorRemoveInterest') + error.message);
        } else {
          toast.success(t('dashboard.interestRemoved'));
          setUserInterests(prev => {
            const newSet = new Set(prev);
            newSet.delete(property.id);
            return newSet;
          });
        }
      } else {
        // Agregar interés
        const { error } = await addInterest(property.id, user.id, t('dashboard.interestedInProperty'));
        if (error) {
          if (error.message.includes('Ya has mostrado interés')) {
            toast.error(t('dashboard.alreadyInterested'));
            // Sincronizar el estado local
            setUserInterests(prev => new Set(prev).add(property.id));
          } else {
            // Si el error es por tabla no existente, lo ignoramos
            if (error.message.includes('Not Acceptable') || error.message.includes('406')) {
              console.log('📝 Tabla property_interests no existe, simulando interés en Dashboard');
              toast.success(t('dashboard.interestSuccess'));
              setUserInterests(prev => new Set(prev).add(property.id));
              void notifyLeadConnectorPropertyInterest(property, user);
            } else {
              toast.error(t('dashboard.errorAddInterest') + error.message);
            }
          }
        } else {
          toast.success(t('dashboard.interestSuccess'));
          setUserInterests(prev => new Set(prev).add(property.id));
          void notifyLeadConnectorPropertyInterest(property, user);
        }
      }
    } catch (err) {
      toast.error(t('dashboard.errorGenericInterest'));
    } finally {
      setLoadingInterests(prev => {
        const newSet = new Set(prev);
        newSet.delete(property.id);
        return newSet;
      });
    }
  };

  useEffect(() => {
    const loadProperties = async () => {
      try {
        const { data, error } = await getProperties();
        if (error) throw error;
        setProperties(data || []);
      } catch (error) {
        console.error('Error loading properties:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProperties();
    loadUserInterests();
  }, [user]);

  const stats = useMemo(() => {
    if (loading || properties.length === 0) {
      return {
        total: 0,
        available: 0,
        onSale: 0,
        sold: 0,
        totalValue: 0,
        avgRoi: 0,
        totalArv: 0
      };
    }

    const total = properties.length;
    const available = properties.filter((p) => p.status === 'available').length;
    const onSale = properties.filter((p) => p.status === 'on_sale').length;
    const sold = properties.filter((p) => p.status === 'sold').length;
    const totalValue = properties.reduce((sum, p) => sum + p.price, 0);
    const avgRoi = properties.reduce((sum, p) => sum + p.roi, 0) / total;
    const totalArv = properties.reduce((sum, p) => sum + p.arv, 0);

    return { total, available, onSale, sold, totalValue, avgRoi, totalArv };
  }, [properties, loading]);

  const fmt = (n: number) =>
    new Intl.NumberFormat(i18n.resolvedLanguage === 'es' ? 'es-US' : 'en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

  const newest = useMemo(() => [...properties].sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '')), [properties]);
  const featured = newest.find((p) => p.status === 'available') ?? newest[0];
  const heroPhotos = featured ? photosOf(featured).slice(0, 4) : ['/inventory-bg.png'];
  const slides = useHeroSlides(heroPhotos.length);
  const recent = newest.slice(0, 5);

  const statusRows = [
    { key: 'available', label: t('dashboard.stats.available'), value: stats.available },
    { key: 'on_sale', label: t('dashboard.stats.onSale'), value: stats.onSale },
    { key: 'sold', label: t('dashboard.stats.sold'), value: stats.sold },
  ];
  const quickLinks = [
    { to: '/properties', label: t('nav.properties'), icon: Building2 },
    { to: '/calculator', label: t('nav.calculator'), icon: Calculator },
    { to: '/deals', label: t('nav.deals'), icon: FolderKanban },
    { to: '/project-manager', label: t('nav.projectManager'), icon: ClipboardList },
    { to: '/financing', label: t('nav.financing'), icon: HandCoins },
  ];
  const heading = 'font-[Montserrat] text-2xl font-bold tracking-[-.03em] sm:text-3xl';
  const figure = 'mt-2 block break-words font-[Montserrat] font-bold leading-none tracking-[-.04em]';

  return (
    <div className="pp space-y-12 sm:space-y-16">
      {/* Portada: la propiedad más reciente en movimiento */}
      <section className={cn('relative isolate flex min-h-[min(74svh,620px)] flex-col justify-end overflow-hidden rounded-[2rem] text-white sm:rounded-[2.5rem]', slides.paused && 'pp-paused')}>
        <HeroImages photos={heroPhotos} slides={slides} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071226] via-[#071226]/55 to-[#071226]/20" />
        <div className="relative space-y-6 p-5 sm:p-10">
          <div className="pp-rise max-w-3xl">
            <p className="font-semibold text-white/85">{t('dashboard.welcome', { name: user?.user_metadata?.full_name || user?.email })}</p>
            <h1 className="mt-2 break-words font-[Montserrat] text-[clamp(2.4rem,6.4vw,4.75rem)] font-bold !leading-[.98] !tracking-[-.045em]">{portal('title', t('dashboard.title'))}</h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">{portal('subtitle', t('dashboard.subtitle'))}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link to="/properties" className="gold-gradient group inline-flex h-14 items-center justify-center gap-2 rounded-full px-7 font-bold text-primary-foreground transition duration-300 hover:brightness-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
              {t('nav.properties')}<ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            {featured && (
              <button type="button" onClick={() => handleViewProperty(featured)} className="flex min-h-14 min-w-0 items-center justify-between gap-5 rounded-full border border-white/15 bg-[#071226]/50 px-6 py-2 text-left backdrop-blur-xl transition duration-300 hover:bg-[#071226]/75 active:scale-95">
                <span className="min-w-0">
                  <span className="block text-xs text-white/75">{t('dashboard.latest')}</span>
                  <span className="block truncate text-sm font-semibold">{featured.city}, {featured.state}</span>
                </span>
                <span className="shrink-0 font-[Montserrat] text-lg font-bold tracking-tight">{fmt(featured.price)}</span>
              </button>
            )}
          </div>
          <HeroProgress count={heroPhotos.length} slides={slides} />
        </div>
      </section>

      {/* Cifras */}
      <section aria-label={t('dashboard.inventoryStatus')} className="grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <div className="gold-gradient flex h-full min-h-44 flex-col justify-between rounded-[1.75rem] p-6 text-[#0b1730] sm:p-7">
            <p className="font-semibold">{t('dashboard.stats.portfolioValue')}</p>
            <span className={cn(figure, 'text-[clamp(2.1rem,4.4vw,3.4rem)]')}>{loading ? '—' : <CountUp value={stats.totalValue} format={fmt} />}</span>
          </div>
        </Reveal>
        <Reveal delay={90} className="lg:col-span-3">
          <div className="glass flex h-full min-h-44 flex-col justify-between rounded-[1.75rem] p-6 sm:p-7">
            <p className="font-semibold text-muted-foreground">{t('dashboard.stats.totalArv')}</p>
            <span className={cn(figure, 'text-[clamp(1.9rem,2.7vw,2.4rem)]')}>{loading ? '—' : <CountUp value={stats.totalArv} format={fmt} />}</span>
          </div>
        </Reveal>
        <Reveal delay={180} className="md:col-span-2 lg:col-span-4">
          <div className="glass flex h-full min-h-44 flex-col justify-between gap-5 rounded-[1.75rem] p-6 sm:p-7">
            <div className="flex items-end justify-between gap-3">
              <p className="font-semibold text-muted-foreground">{t('dashboard.stats.totalProperties')}</p>
              <span className={cn(figure, 'mt-0 text-4xl')}>{loading ? '—' : <CountUp value={stats.total} />}</span>
            </div>
            <div>
              <div aria-hidden="true" className="flex h-2.5 gap-0.5">
                {statusRows.filter((r) => r.value > 0).map((r) => (
                  <span key={r.key} className={cn('min-w-1.5 rounded-[4px] transition-all duration-700', STATUS_DOT[r.key])} style={{ flexGrow: r.value, flexBasis: 0 }} />
                ))}
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-2">
                {statusRows.map((r) => (
                  <div key={r.key} className="flex min-w-0 flex-col-reverse justify-end">
                    <dt className="mt-1 flex items-start gap-1.5 text-xs leading-tight text-muted-foreground"><span className={cn('mt-1 h-1.5 w-1.5 shrink-0 rounded-full', STATUS_DOT[r.key])} />{r.label}</dt>
                    <dd className="text-xl font-bold leading-none tabular-nums">{loading ? '—' : r.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Propiedades recientes */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-3">
          <h2 className={heading}>{t('dashboard.recentProperties')}</h2>
          <Link to="/properties" className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-semibold text-gold-300 hover:text-gold-200">
            {t('dashboard.seeAll')}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        {!loading && recent.length === 0 ? (
          <p className="glass rounded-[1.75rem] px-6 py-16 text-center text-muted-foreground">{t('dashboard.noProperties')}</p>
        ) : (
          // Celular: se deslizan. Pantallas grandes: mosaico exacto cuando hay cinco.
          <div className={cn('pp-noscroll -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 sm:mx-0 sm:gap-4 sm:px-0', (loading || recent.length === 5) && 'lg:grid lg:auto-rows-[250px] lg:grid-cols-4 lg:overflow-visible lg:[&>:first-child]:col-span-2 lg:[&>:first-child]:row-span-2')}>
            {loading
              ? Array.from({ length: 5 }, (_, i) => <div key={i} className="h-80 w-[78%] shrink-0 animate-pulse rounded-[1.75rem] bg-white/[0.06] sm:w-80 lg:h-auto lg:w-auto" />)
              : recent.map((p) => (
                <article key={p.id} className="pp-tile group relative isolate h-80 w-[78%] shrink-0 snap-center overflow-hidden rounded-[1.75rem] text-white sm:w-80 lg:h-auto lg:w-auto">
                  <img src={photosOf(p)[0]} alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover" />
                  <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#071226]/95 via-[#071226]/30 to-transparent" />
                  <button type="button" onClick={() => handleViewProperty(p)} className="flex h-full w-full flex-col justify-end p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary">
                    <span className="font-[Montserrat] text-2xl font-bold tracking-[-.03em]">{fmt(p.price)}</span>
                    <span className="mt-1 line-clamp-1 font-semibold">{p.title}</span>
                    <span className="mt-0.5 flex items-center gap-2 text-[13px] text-white/80"><span className={cn('h-2 w-2 shrink-0 rounded-full', STATUS_DOT[p.status])} /><span className="truncate">{p.city}, {p.state}</span></span>
                  </button>
                  {user && user.role !== 'admin' && p.status === 'available' && (
                    <button type="button" onClick={() => handleToggleInterest(p)} disabled={loadingInterests.has(p.id)} aria-pressed={userInterests.has(p.id)} aria-label={userInterests.has(p.id) ? t('dashboard.interested') : t('dashboard.interest')} title={userInterests.has(p.id) ? t('dashboard.interested') : t('dashboard.interest')} className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#071226]/60 backdrop-blur-md transition hover:bg-[#071226]/85 active:scale-90 disabled:opacity-50">
                      <Heart className={cn('h-5 w-5', userInterests.has(p.id) && 'fill-red-500 text-red-500')} />
                    </button>
                  )}
                </article>
              ))}
          </div>
        )}
      </section>

      {/* Accesos */}
      <section className="space-y-5">
        <h2 className={heading}>{t('dashboard.tools')}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {quickLinks.map((item, i) => (
            <Reveal key={item.to} delay={i * 60} className={cn(i === 0 && 'col-span-2 lg:col-span-1')}>
              <Link to={item.to} className="glass group flex h-full min-h-36 flex-col justify-between gap-6 rounded-[1.75rem] p-5 transition duration-500 [transition-timing-function:var(--pp-ease)] hover:-translate-y-1.5 hover:border-gold-400/50 active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                <span className="flex items-start justify-between gap-2">
                  <item.icon className="h-7 w-7 text-gold-400" strokeWidth={1.75} aria-hidden="true" />
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition duration-300 group-hover:translate-x-1 group-hover:text-gold-300" />
                </span>
                <span className="min-w-0 break-words text-[15px] font-semibold leading-tight sm:text-base">{item.label}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <PropertyDetail property={selectedProperty} open={!!selectedProperty} onClose={() => setSelectedProperty(null)} />
    </div>
  );
};

export default Dashboard;
