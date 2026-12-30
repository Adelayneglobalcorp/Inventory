import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { getProperties, deleteProperty, updateProperty } from '@/lib/properties';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Building2, Heart, Search } from 'lucide-react';
import type { Property } from '@/types/property';
import { toast } from 'sonner';
import { usePdfShare } from '@/hooks/usePdfShare';
import PropertyInterests from '@/components/PropertyInterests';
import { addInterest, checkUserInterest, getUserInterests, removeInterestByUserAndProperty } from '@/lib/interests';
import { notifyLeadConnectorPropertyInterest } from '@/lib/propertyInterestWebhook';
import { useTranslation } from 'react-i18next';
import { Slider } from '@/components/ui/slider';
import { FiguresDisclaimer } from '@/components/properties/FiguresDisclaimer';
import { Reveal } from '@/components/public/Reveal';
import { InventoryCard } from '@/components/properties/InventoryCard';

// Tope del filtro de precio: en el máximo no se oculta ninguna propiedad
const MAX_PRICE = 5000000;

interface PropertyListProps {
  onEdit?: (property: Property) => void;
  onView?: (property: Property) => void;
  adminMode?: boolean;
  showAdminActions?: boolean;
}

export const PropertyList = forwardRef<
  { refreshProperties: () => void },
  PropertyListProps
>(({ onEdit, onView, adminMode = false, showAdminActions = false }, ref) => {
  const { t, i18n } = useTranslation();
  const { user, role } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('newest');
  const [priceRange, setPriceRange] = useState<number[]>([0, MAX_PRICE]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [propertyToDelete, setPropertyToDelete] = useState<Property | null>(null);
  const [interestsDialogOpen, setInterestsDialogOpen] = useState(false);
  const [selectedPropertyForInterests, setSelectedPropertyForInterests] = useState<Property | null>(null);
  const [userInterests, setUserInterests] = useState<Set<string>>(new Set());
  const [loadingInterests, setLoadingInterests] = useState<Set<string>>(new Set());
  const { shareProperty, isGenerating } = usePdfShare();

  useEffect(() => {
    loadProperties();
  }, []);

  useImperativeHandle(ref, () => ({
    refreshProperties: loadProperties
  }));

  const loadProperties = async () => {
    setLoading(true);
    setError(null);

    try {
      const { data, error } = await getProperties();
      if (error) throw error;

      setProperties(data || []);
    } catch (err: any) {
      setError(err.message);
      toast.error(t('uiFixes.propertyLoadFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleQuickStatusUpdate = async (propertyId: string, newStatus: string) => {
    try {
      const { error } = await updateProperty(propertyId, { status: newStatus as any });
      if (error) throw new Error(typeof error === 'string' ? error : 'Error desconocido');
      
      toast.success(t('uiFixes.propertyStatusSaved'));
      
      // Update local state without full reload
      setProperties(prev => prev.map(p => 
        p.id === propertyId ? { ...p, status: newStatus as any } : p
      ));
    } catch (err: any) {
      toast.error(t('uiFixes.propertyStatusFailed'));
    }
  };

  const handleDelete = async () => {
    if (!propertyToDelete) return;

    try {
      const { error } = await deleteProperty(propertyToDelete.id);
      if (error) throw error;

      toast.success(t('uiFixes.propertyDeleted'));
      setDeleteDialogOpen(false);
      loadProperties();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleViewInterests = (property: Property) => {
    setSelectedPropertyForInterests(property);
    setInterestsDialogOpen(true);
    loadUserInterests();
  };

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

  const handleToggleInterest = async (property: Property) => {
    if (!user || user.role === 'admin') {
      toast.error(t('dashboard.adminNoInterest'));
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
        const { error } = await addInterest(property.id, user.id, 'Interesado en esta propiedad');
        if (error) {
          if (error.message.includes('Ya has mostrado interés')) {
            toast.error(t('dashboard.alreadyInterested'));
            // Sincronizar el estado local
            setUserInterests(prev => new Set(prev).add(property.id));
          } else {
            // Si el error es por tabla no existente, lo ignoramos
            if (error.message.includes('Not Acceptable') || error.message.includes('406')) {
              console.log('📝 Tabla property_interests no existe, simulando interés en PropertyList');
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

  const filteredProperties = properties.filter(property => {
    const matchesSearch = property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.city.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || property.status === statusFilter;
    const matchesPrice = property.price >= priceRange[0] && (priceRange[1] >= MAX_PRICE || property.price <= priceRange[1]);

    return matchesSearch && matchesStatus && matchesPrice;
  }).sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
    } else if (sortBy === 'price_asc') {
      return a.price - b.price;
    } else if (sortBy === 'price_desc') {
      return b.price - a.price;
    }
    return 0;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(i18n.resolvedLanguage === 'es' ? 'es-US' : 'en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const statusTabs = [
    { value: 'all', label: t('uiFixes.allShort'), count: properties.length },
    { value: 'available', label: t('properties.list.filters.available'), count: properties.filter((p) => p.status === 'available').length },
    { value: 'on_sale', label: t('properties.list.filters.onSale'), count: properties.filter((p) => p.status === 'on_sale').length },
    { value: 'sold', label: t('properties.list.filters.sold'), count: properties.filter((p) => p.status === 'sold').length },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,290px),1fr))] gap-4 sm:gap-6" role="status" aria-label={t('properties.list.loading')}>
        {Array.from({ length: 6 }, (_, i) => <div key={i} className="h-[30rem] animate-pulse rounded-[1.75rem] bg-white/[0.06]" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Búsqueda y filtros en una sola pieza */}
      <div className="glass space-y-4 rounded-[1.75rem] p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={t('properties.list.filters.searchPlaceholder')}
              aria-label={t('properties.list.filters.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-14 rounded-2xl border-white/10 bg-background/50 pl-14 text-base"
            />
          </div>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger aria-label={t('uiFixes.sortBy')} className="h-14 rounded-2xl border-white/10 bg-background/50 px-5 lg:w-56">
              <SelectValue placeholder={t('uiFixes.sortBy')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">{t('uiFixes.sortNewest')}</SelectItem>
              <SelectItem value="price_asc">{t('uiFixes.sortLow')}</SelectItem>
              <SelectItem value="price_desc">{t('uiFixes.sortHigh')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label={t('properties.list.filters.status')} className="grid grid-cols-2 gap-1.5 sm:flex">
            {statusTabs.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => setStatusFilter(s.value)}
                aria-pressed={statusFilter === s.value}
                className={`flex min-h-11 items-center justify-between gap-2.5 rounded-full px-4 text-sm font-semibold transition duration-300 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${statusFilter === s.value ? 'bg-white text-[#0b1730]' : 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]'}`}
              >
                {s.label}<span className="tabular-nums opacity-70">{s.count}</span>
              </button>
            ))}
          </div>
          <div className="w-full space-y-3 px-1 pb-1 lg:max-w-sm">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-muted-foreground">{t('uiFixes.priceRange')}</span>
              <span className="font-semibold tabular-nums">{formatCurrency(priceRange[0])} – {formatCurrency(priceRange[1])}{priceRange[1] >= MAX_PRICE && '+'}</span>
            </div>
            <Slider min={0} max={MAX_PRICE} step={10000} value={priceRange} onValueChange={(val) => setPriceRange(val)} className="cursor-pointer" />
          </div>
        </div>
      </div>

      <p className="px-1 text-sm text-muted-foreground" aria-live="polite">{t('properties.list.total', { count: filteredProperties.length })}</p>

      {/* Grid de Tarjetas de Propiedades */}
      <div className="space-y-4">
        {filteredProperties.length === 0 ? (
          <div className="text-center py-20 bg-muted/20 rounded-3xl border-2 border-dashed border-border/50">
            <Building2 className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground font-medium">{t('properties.list.noProperties')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,290px),1fr))] gap-4 sm:gap-6">
            <div className="col-span-full"><FiguresDisclaimer compact /></div>
            {filteredProperties.map((property, i) => (
              <Reveal key={property.id} delay={(i % 3) * 80} className="min-w-0">
              <InventoryCard
                property={property}
                admin={showAdminActions && role === 'admin'}
                canShowInterest={!!user && user.role !== 'admin' && property.status === 'available' && !adminMode}
                interested={userInterests.has(property.id)}
                interestLoading={loadingInterests.has(property.id)}
                pdfLoading={isGenerating}
                onView={() => onView?.(property)}
                onSharePdf={() => void shareProperty(property)}
                onToggleInterest={() => void handleToggleInterest(property)}
                onEdit={() => onEdit?.(property)}
                onDelete={() => {
                  setPropertyToDelete(property);
                  setTimeout(() => setDeleteDialogOpen(true), 0);
                }}
                onStatusChange={(status) => void handleQuickStatusUpdate(property.id, status)}
              />
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {/* Diálogo de Confirmación de Eliminación */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('properties.list.delete.title')}</DialogTitle>
            <DialogDescription>
              {t('properties.list.delete.description', { title: propertyToDelete?.title })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              {t('properties.list.delete.cancel')}
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              {t('properties.list.delete.confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Diálogo de Intereses */}
      <Dialog open={interestsDialogOpen} onOpenChange={setInterestsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-red-500" />
              {t('properties.interests.title')}
            </DialogTitle>
          </DialogHeader>
          {selectedPropertyForInterests && (
            <PropertyInterests
              propertyId={selectedPropertyForInterests.id}
              propertyTitle={selectedPropertyForInterests.title}
            />
          )}
        </DialogContent>
      </Dialog>

    </div>
  );
});

PropertyList.displayName = 'PropertyList';
