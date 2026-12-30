import React, { useState } from 'react';
import { Property, PropertyStatus } from '@/types/property';
import { PhotosLinkError, PhotosUploadError, newSaveSession, savePropertyWithPhotos } from '@/lib/savePropertyWithPhotos';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from 'react-i18next';
import { parseDealMessage } from '@/lib/dealImport';
import { fetchDropboxPhotos } from '@/lib/dropboxPhotos';
import { PENDING_ALLOWED, computeFinancials, isEmptyValue as isEmpty, toPropertyPayload } from '@/lib/propertyFinancials';

// Campo del formulario → etiqueta i18n (admin.properties.form.fields.*)
const FIELD_LABEL: Record<string, string> = {
  title: 'title', property_type: 'type', address: 'address', city: 'city', state: 'state',
  zip_code: 'zipCode', bedrooms: 'bedrooms', bathrooms: 'bathrooms', sqft: 'sqft',
  year_built: 'yearBuilt', description: 'description', price: 'price', arv: 'arv',
  rehab_cost: 'rehab', other_costs: 'otherCosts', monthly_rent: 'rent', operating_expenses: 'operatingExpenses',
};

interface PropertyFormProps {
  property?: Property;
  onSuccess?: () => void;
  onCancel?: () => void;
  /** Solo para la página de prueba local: el botón Guardar queda desactivado. */
  previewOnly?: boolean;
  /** Solo para la página de prueba local: recibe la propiedad tal como quedaría guardada. */
  onPreviewChange?: (property: Property) => void;
}

export const PropertyForm: React.FC<PropertyFormProps> = ({
  property,
  onSuccess,
  onCancel,
  previewOnly = false,
  onPreviewChange
}) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [saveProgress, setSaveProgress] = useState<{ done: number; total: number } | null>(null);
  // Recuerda lo ya guardado para que reintentar no duplique la propiedad ni las fotos.
  const saveSession = React.useRef(newSaveSession(property?.id));
  const [error, setError] = useState<string | null>(null);
  const [images, setImages] = useState<Array<File | { url: string, name?: string }>>([]);
  const [imagePreview, setImagePreview] = useState<string[]>([]);

  // Inject Dropbox script
  React.useEffect(() => {
    if (!document.getElementById('dropboxjs')) {
      const script = document.createElement('script');
      script.src = 'https://www.dropbox.com/static/api/2/dropins.js';
      script.id = 'dropboxjs';
      script.setAttribute('data-app-key', import.meta.env.VITE_DROPBOX_APP_KEY || 'your_app_key_here');
      document.body.appendChild(script);
    }
  }, []);

  const handleDropboxUpload = () => {
    if ((window as any).Dropbox) {
      (window as any).Dropbox.choose({
        success: function (files: any[]) {
          const newImages = files.map(f => ({ url: f.link, name: f.name }));
          setImages(prev => [...prev, ...newImages]);
          setImagePreview(prev => [...prev, ...files.map(f => f.thumbnailLink || f.link)]);
        },
        linkType: "direct",
        multiselect: true,
        extensions: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
      });
    } else {
      console.error("Dropbox API not loaded");
    }
  };

  // Form state
  const [formData, setFormData] = useState({
    title: property?.title || '',
    address: property?.address || '',
    city: property?.city || '',
    state: property?.state || '',
    zip_code: property?.zip_code || '',
    price: property?.price || '' as any,
    arv: property?.arv ?? '' as any,
    roi: property?.roi || 0,
    bedrooms: property?.bedrooms || '' as any,
    bathrooms: property?.bathrooms || '' as any,
    sqft: property?.sqft || '' as any,
    year_built: property?.year_built ?? '' as any,
    status: property?.status || 'available' as PropertyStatus,
    property_type: property?.property_type || '',
    description: property?.description || '',
    rehab_cost: property?.rehab_cost ?? '' as any,
    monthly_rent: property?.monthly_rent ?? '' as any,
    other_costs: property?.other_costs ?? '' as any,
    operating_expenses: property?.operating_expenses ?? '' as any,
    total_investment: property?.total_investment || 0,
    net_profit: property?.net_profit || 0,
    annual_income: property?.annual_income || 0,
    annual_noi: property?.annual_noi || 0,
    cap_rate: property?.cap_rate || 0,
  });

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setImages(prev => [...prev, ...files]);

    // Create preview URLs
    const newPreviews = files.map(file => URL.createObjectURL(file as File));
    setImagePreview(prev => [...prev, ...newPreviews]);
  };

  // Automated Calculations
  React.useEffect(() => {
    setFormData(prev => ({ ...prev, ...computeFinancials(prev) }));
  }, [formData.price, formData.rehab_cost, formData.other_costs, formData.arv, formData.monthly_rent, formData.operating_expenses]);

  React.useEffect(() => {
    if (!previewOnly || !onPreviewChange) return;
    onPreviewChange({
      ...toPropertyPayload(formData),
      id: 'preview',
      property_images: imagePreview.map((url, i) => ({ id: String(i), url, is_primary: i === 0, sort_order: i })),
    } as unknown as Property);
  }, [previewOnly, onPreviewChange, formData, imagePreview]);

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreview(prev => prev.filter((_, i) => i !== index));
  };

  const makePrimary = (index: number) => {
    const move = <T,>(arr: T[]) => [arr[index], ...arr.filter((_, i) => i !== index)];
    setImages(prev => move(prev));
    setImagePreview(prev => move(prev));
  };

  // ── Importar desde WhatsApp ────────────────────────────────────────────────
  const [importText, setImportText] = useState('');
  const [importing, setImporting] = useState(false);
  const [importStatus, setImportStatus] = useState<{ kind: 'info' | 'ok' | 'error'; text: string } | null>(null);
  const [importMissing, setImportMissing] = useState<string[]>([]);
  const [importSkipped, setImportSkipped] = useState<string[]>([]);

  const canWait = (field: string) => (PENDING_ALLOWED as readonly string[]).includes(field);
  const valueOf = (field: string) => (formData as Record<string, unknown>)[field];
  // Propiedad guardada con pendientes: se resaltan también al volver a editarla.
  const flagged = property ? [...PENDING_ALLOWED] as string[] : importMissing;
  /** Rojo = obligatorio que falta. Ámbar = puede completarse después. */
  const hl = (field: string) =>
    flagged.includes(field) && isEmpty(valueOf(field))
      ? canWait(field) ? 'border-amber-500 ring-2 ring-amber-500/30' : 'border-red-500 ring-2 ring-red-500/30'
      : undefined;
  const stillMissing = flagged.filter(f => isEmpty(valueOf(f)));
  const missingRequired = stillMissing.filter(f => !canWait(f));
  const missingLater = stillMissing.filter(canWait);
  const fmtCalc = (n: number | null, prefix = '$') =>
    n === null ? t('admin.properties.form.pending.calc') : `${prefix}${n.toLocaleString()}`;

  // Pasos del formulario (pestañas mostradas como pasos 1-2-3)
  const STEPS = ['basic', 'financial', 'media'] as const;
  type Step = typeof STEPS[number];
  const STEP_FIELDS: Record<Step, string[]> = {
    basic: ['title', 'property_type', 'address', 'city', 'state', 'zip_code', 'bedrooms', 'bathrooms', 'sqft', 'year_built', 'description'],
    financial: ['price', 'arv', 'rehab_cost', 'other_costs', 'monthly_rent', 'operating_expenses'],
    media: [],
  };
  const [step, setStep] = useState<Step>('basic');
  const pendingIn = (s: Step) =>
    s === 'media' ? (images.length === 0 ? 1 : 0) : STEP_FIELDS[s].filter(f => isEmpty(valueOf(f))).length;
  const goTo = (s: Step) => {
    setStep(s);
    document.getElementById('property-steps')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const StepNav = ({ current }: { current: Step }) => {
    const i = STEPS.indexOf(current);
    const next = STEPS[i + 1];
    const prev = STEPS[i - 1];
    return (
      <div className="flex justify-between items-center pt-6 mt-2 border-t">
        {prev ? (
          <Button type="button" variant="ghost" onClick={() => goTo(prev)}>
            ← {t('admin.properties.form.actions.back')}
          </Button>
        ) : <span />}
        {next && (
          <Button type="button" size="lg" onClick={() => goTo(next)}>
            {t('admin.properties.form.actions.next', { step: t(`admin.properties.form.tabs.${next}`) })} →
          </Button>
        )}
      </div>
    );
  };

  const handleImport = async () => {
    setImportStatus({ kind: 'info', text: t('admin.properties.form.import.reading') });
    setImportSkipped([]);
    const parsed = parseDealMessage(importText);
    const filled = Object.keys(parsed.fields).length;
    if (!parsed.fields.address && !parsed.fields.price) {
      setImportStatus({ kind: 'error', text: t('admin.properties.form.import.nothing') });
      return;
    }
    setFormData(prev => ({ ...prev, ...parsed.fields }));
    setImportMissing(parsed.missing);

    if (!parsed.dropboxUrl) {
      setImportStatus({ kind: 'ok', text: t('admin.properties.form.import.doneNoPhotos', { filled }) });
      return;
    }
    setImporting(true);
    try {
      const mb = (n: number) => (n / 1048576).toFixed(0);
      const { files, skipped } = await fetchDropboxPhotos(parsed.dropboxUrl, p => {
        setImportStatus({
          kind: 'info',
          text: p.phase === 'download'
            ? t('admin.properties.form.import.downloading', { done: mb(p.done), total: p.total ? mb(p.total) : '?' })
            : t('admin.properties.form.import.processing', { done: p.done, total: p.total }),
        });
      });
      setImages(files);
      setImagePreview(files.map(f => URL.createObjectURL(f)));
      setImportSkipped(skipped);
      setImportStatus({ kind: 'ok', text: t('admin.properties.form.import.done', { filled, photos: files.length }) });
    } catch (err) {
      console.error('Dropbox import error:', err);
      setImportStatus({ kind: 'error', text: t('admin.properties.form.import.photosError') });
    } finally {
      setImporting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Los campos de los otros pasos no están en pantalla: el navegador no los valida.
    const incomplete = STEPS.find(s => STEP_FIELDS[s].some(f => !canWait(f) && isEmpty(valueOf(f))));
    if (incomplete) {
      const names = STEP_FIELDS[incomplete].filter(f => !canWait(f) && isEmpty(valueOf(f)));
      setError(t('admin.properties.form.pending.required', {
        fields: names.map(f => t(`admin.properties.form.fields.${FIELD_LABEL[f] || f}`)).join(', '),
      }));
      goTo(incomplete);
      return;
    }
    if (previewOnly) return;
    setLoading(true);
    setError(null);

    try {
      await savePropertyWithPhotos(saveSession.current, toPropertyPayload(formData), images, {
        onProgress: (done, total) => setSaveProgress({ done, total }),
      });

      onSuccess?.();
    } catch (err: any) {
      console.error('Error saving property:', err);
      if (err instanceof PhotosUploadError) {
        setError(t(`admin.properties.form.save.${property ? 'photosFailedEdit' : 'photosFailed'}`, { failed: err.failed, total: err.total }));
      } else if (err instanceof PhotosLinkError) {
        setError(t('admin.properties.form.save.linkFailed'));
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
      setSaveProgress(null);
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>{property ? t('admin.properties.form.titleEdit') : t('admin.properties.form.titleNew')}</CardTitle>
        <CardDescription>
          {t('admin.properties.form.description')}
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {!property && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-3">
              <div>
                <p className="font-semibold text-sm flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-emerald-600" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z" /></svg>
                  {t('admin.properties.form.import.title')}
                </p>
                <p className="text-xs text-muted-foreground mt-1">{t('admin.properties.form.import.hint')}</p>
              </div>
              <Textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder={t('admin.properties.form.import.placeholder')}
                rows={5}
                className="font-mono text-xs bg-background"
                disabled={importing}
              />
              <Button type="button" onClick={handleImport} disabled={importing || !importText.trim()} className="bg-emerald-600 hover:bg-emerald-700">
                {importing ? '…' : t('admin.properties.form.import.button')}
              </Button>
              {importStatus && (
                <p className={`text-sm ${importStatus.kind === 'error' ? 'text-red-600' : importStatus.kind === 'ok' ? 'text-emerald-700' : 'text-muted-foreground'}`}>
                  {importStatus.text}
                </p>
              )}
              {importSkipped.length > 0 && (
                <p className="text-xs text-muted-foreground">{t('admin.properties.form.import.skipped', { files: importSkipped.join(', ') })}</p>
              )}
            </div>
          )}

          {!importing && ([
            [missingRequired, 'import.missing', 'text-red-600', 'border-red-500/50 text-red-600'],
            [missingLater, 'pending.later', 'text-amber-600', 'border-amber-500/50 text-amber-600'],
          ] as const).map(([fields, key, textCls, badgeCls]) => fields.length > 0 && (
            <div key={key} className="text-sm">
              <p className={`${textCls} font-medium`}>{t(`admin.properties.form.${key}`)}</p>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {fields.map(f => (
                  <Badge key={f} variant="outline" className={badgeCls}>
                    {t(`admin.properties.form.fields.${FIELD_LABEL[f] || f}`)}
                  </Badge>
                ))}
              </div>
            </div>
          ))}

          <Tabs id="property-steps" value={step} onValueChange={v => setStep(v as Step)} className="w-full scroll-mt-4">
            <TabsList className="grid w-full grid-cols-3 h-auto gap-2 bg-transparent p-0 mb-4">
              {STEPS.map((s, i) => {
                const pending = pendingIn(s);
                const done = STEPS.indexOf(step) > i && pending === 0;
                return (
                  <TabsTrigger
                    key={s}
                    value={s}
                    className="group flex flex-col sm:flex-row items-center sm:justify-start gap-1 sm:gap-3 h-auto py-2 sm:py-3 px-2 sm:px-3 text-center sm:text-left rounded-xl border-2 border-border bg-background text-left whitespace-normal hover:border-primary/50 data-[state=active]:border-primary data-[state=active]:bg-primary/5 data-[state=active]:shadow-sm"
                  >
                    <span className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${done ? 'bg-green-600 text-white' : 'bg-muted text-muted-foreground group-data-[state=active]:bg-primary group-data-[state=active]:text-primary-foreground'}`}>
                      {done ? '✓' : i + 1}
                    </span>
                    <span className="flex flex-col min-w-0 items-center sm:items-start">
                      <span className="text-xs sm:text-sm font-semibold leading-tight break-words">{t(`admin.properties.form.tabs.${s}`)}</span>
                      {pending > 0 && s !== 'media' && (flagged.length > 0 || STEPS.indexOf(step) > i) && (
                        <span className={`text-xs font-medium ${STEP_FIELDS[s].some(f => !canWait(f) && isEmpty(valueOf(f))) ? 'text-red-600' : 'text-amber-600'}`}>{t('admin.properties.form.actions.pending', { count: pending })}</span>
                      )}
                    </span>
                  </TabsTrigger>
                );
              })}
            </TabsList>

            <TabsContent value="basic" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">{t('admin.properties.form.fields.title')} <span className="text-red-500">*</span></Label>
                  <Input
                    id="title"
                    className={hl('title')}
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder={t('admin.properties.form.fields.titlePlaceholder')}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="property_type">{t('admin.properties.form.fields.type')} <span className="text-red-500">*</span></Label>
                  <Input
                    id="property_type"
                    className={hl('property_type')}
                    value={formData.property_type}
                    onChange={(e) => handleInputChange('property_type', e.target.value)}
                    placeholder={t('admin.properties.form.fields.typePlaceholder')}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">{t('admin.properties.form.fields.address')} <span className="text-red-500">*</span></Label>
                <Input
                  id="address"
                  className={hl('address')}
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder={t('admin.properties.form.fields.addressPlaceholder')}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">{t('admin.properties.form.fields.city')} <span className="text-red-500">*</span></Label>
                  <Input
                    id="city"
                    className={hl('city')}
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    placeholder={t('admin.properties.form.fields.city')}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">{t('admin.properties.form.fields.state')} <span className="text-red-500">*</span></Label>
                  <Input
                    id="state"
                    className={hl('state')}
                    value={formData.state}
                    onChange={(e) => handleInputChange('state', e.target.value)}
                    placeholder={t('admin.properties.form.fields.state')}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="zip_code">{t('admin.properties.form.fields.zipCode')} <span className="text-red-500">*</span></Label>
                  <Input
                    id="zip_code"
                    className={hl('zip_code')}
                    value={formData.zip_code}
                    onChange={(e) => handleInputChange('zip_code', e.target.value)}
                    placeholder="12345"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bedrooms">{t('admin.properties.form.fields.bedrooms')} <span className="text-red-500">*</span></Label>
                  <Input
                    id="bedrooms"
                    className={hl('bedrooms')}
                    type="number"
                    value={formData.bedrooms}
                    onChange={(e) => handleInputChange('bedrooms', e.target.value === '' ? '' : parseInt(e.target.value))}
                    min="0"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bathrooms">{t('admin.properties.form.fields.bathrooms')} <span className="text-red-500">*</span></Label>
                  <Input
                    id="bathrooms"
                    className={hl('bathrooms')}
                    type="number"
                    step="0.5"
                    value={formData.bathrooms}
                    onChange={(e) => handleInputChange('bathrooms', e.target.value === '' ? '' : parseFloat(e.target.value))}
                    min="0"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sqft">{t('admin.properties.form.fields.sqft')} <span className="text-red-500">*</span></Label>
                  <Input
                    id="sqft"
                    className={hl('sqft')}
                    type="number"
                    value={formData.sqft}
                    onChange={(e) => handleInputChange('sqft', e.target.value === '' ? '' : parseInt(e.target.value))}
                    min="0"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="year_built">{t('admin.properties.form.fields.yearBuilt')}</Label>
                  <Input
                    id="year_built"
                    className={hl('year_built')}
                    type="number"
                    value={formData.year_built}
                    onChange={(e) => handleInputChange('year_built', e.target.value === '' ? '' : parseInt(e.target.value))}
                    min="1800"
                    max={new Date().getFullYear() + 5}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">{t('admin.properties.form.fields.description')} <span className="text-red-500">*</span></Label>
                <Textarea
                  id="description"
                  className={hl('description')}
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder={t('admin.properties.form.fields.descriptionPlaceholder')}
                  rows={4}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">{t('admin.properties.form.fields.status')}</Label>
                <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">{t('properties.list.status.available')}</SelectItem>
                    <SelectItem value="on_sale">{t('properties.list.status.onSale')}</SelectItem>
                    <SelectItem value="sold">{t('properties.list.status.sold')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <StepNav current="basic" />
            </TabsContent>

            <TabsContent value="financial" className="space-y-6">
              {/* Manual Inputs Section */}
              <div className="space-y-4">
                <h4 className="font-bold text-primary flex items-center gap-2 text-sm uppercase tracking-wider">
                  <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs">A</span>
                  {t('admin.properties.form.sections.manualInputs')}
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">{t('admin.properties.form.fields.price')} <span className="text-red-500">*</span></Label>
                    <Input
                      id="price"
                      className={hl('price')}
                      type="number"
                      value={formData.price}
                      onChange={(e) => handleInputChange('price', e.target.value === '' ? '' : parseFloat(e.target.value))}
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="arv">{t('admin.properties.form.fields.arv')}</Label>
                    <Input
                      id="arv"
                      className={hl('arv')}
                      type="number"
                      value={formData.arv}
                      onChange={(e) => handleInputChange('arv', e.target.value === '' ? '' : parseFloat(e.target.value))}
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rehab_cost">{t('admin.properties.form.fields.rehab')}</Label>
                    <Input
                      id="rehab_cost"
                      className={hl('rehab_cost')}
                      type="number"
                      value={formData.rehab_cost}
                      onChange={(e) => handleInputChange('rehab_cost', e.target.value === '' ? '' : parseFloat(e.target.value))}
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="other_costs">{t('admin.properties.form.fields.otherCosts')}</Label>
                    <Input
                      id="other_costs"
                      className={hl('other_costs')}
                      type="number"
                      value={formData.other_costs}
                      onChange={(e) => handleInputChange('other_costs', e.target.value === '' ? '' : parseFloat(e.target.value))}
                      min="0"
                      step="0.01"
                      placeholder={t('uiFixes.formHoldingCost')}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="monthly_rent">{t('admin.properties.form.fields.rent')}</Label>
                    <Input
                      id="monthly_rent"
                      className={hl('monthly_rent')}
                      type="number"
                      value={formData.monthly_rent}
                      onChange={(e) => handleInputChange('monthly_rent', e.target.value === '' ? '' : parseFloat(e.target.value))}
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="operating_expenses">{t('admin.properties.form.fields.operatingExpenses')}</Label>
                    <Input
                      id="operating_expenses"
                      className={hl('operating_expenses')}
                      type="number"
                      value={formData.operating_expenses}
                      onChange={(e) => handleInputChange('operating_expenses', e.target.value === '' ? '' : parseFloat(e.target.value))}
                      min="0"
                      step="0.01"
                      placeholder={t('uiFixes.formOperatingMonthly')}
                    />
                  </div>
                </div>
              </div>

              {/* Fix & Flip Automated Results */}
              <div className="space-y-4 pt-4 border-t border-border/40">
                <h4 className="font-bold text-emerald-600 flex items-center gap-2 text-sm uppercase tracking-wider">
                  <span className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-xs">B</span>
                  Fix & Flip (📊 {t('admin.properties.form.sections.fixAndFlip')})
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-emerald-500/5 rounded-xl border border-emerald-500/10 shadow-inner">
                  <div className="space-y-1">
                    <Label className="text-[10px] text-muted-foreground uppercase tracking-widest">{t('admin.properties.form.fields.totalInvestment')}</Label>
                    <p className="text-lg font-black text-foreground">{fmtCalc(formData.total_investment)}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] text-muted-foreground uppercase tracking-widest">{t('admin.properties.form.fields.netProfit')}</Label>
                    <p className="text-lg font-black text-emerald-600">{fmtCalc(formData.net_profit)}</p>
                  </div>
                </div>
              </div>

              {/* Rental Automated Results */}
              <div className="space-y-4 pt-4 border-t border-border/40">
                <h4 className="font-bold text-amber-600 flex items-center gap-2 text-sm uppercase tracking-wider">
                  <span className="w-6 h-6 rounded-full bg-amber-100 flex items-center justify-center text-xs">C</span>
                  🏢 {t('admin.properties.form.sections.rent')}
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-amber-500/5 rounded-xl border border-amber-500/10 shadow-inner">
                  <div className="space-y-1">
                    <Label className="text-[10px] text-muted-foreground uppercase tracking-widest">{t('admin.properties.form.fields.annualIncome')}</Label>
                    <p className="text-lg font-black text-foreground">{fmtCalc(formData.annual_income)}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] text-muted-foreground uppercase tracking-widest">{t('admin.properties.form.fields.annualNoi')}</Label>
                    <p className="text-lg font-black text-amber-600">{fmtCalc(formData.annual_noi)}</p>
                  </div>
                </div>
              </div>
              <StepNav current="financial" />
            </TabsContent>

            <TabsContent value="media" className="space-y-4">
              <div className="space-y-4">
                <Label>{t('admin.properties.form.fields.images')}</Label>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Label htmlFor="images" className="cursor-pointer inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 flex-1 sm:flex-none">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                    {t('admin.properties.form.actions.uploadDesktop')}
                  </Label>
                  <Input
                    id="images"
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />

                  <Button type="button" variant="outline" onClick={handleDropboxUpload} className="text-[#0061FE] border-[#0061FE]/20 hover:bg-[#0061FE]/5 flex-1 sm:flex-none">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12.01 2.825l-7.98 5.145 7.98 5.155 7.99-5.155-7.99-5.145zm-7.98 10.84l7.98 5.145 7.99-5.145-7.99-5.155-7.98 5.155zm7.98 6.015l-7.98-5.145V15.4l7.98 5.155 7.99-5.155v-.865l-7.99 5.145z" />
                    </svg>
                    {t('admin.properties.form.actions.uploadDropbox')}
                  </Button>
                </div>

                <p className="text-sm text-muted-foreground mt-2">
                  {t('admin.properties.form.fields.imagesHint')}
                </p>
              </div>

              {imagePreview.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {imagePreview.map((preview, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        ×
                      </button>
                      {index === 0 ? (
                        <Badge className="absolute top-2 left-2">{t('admin.properties.form.fields.primary')}</Badge>
                      ) : (
                        <button
                          type="button"
                          onClick={() => makePrimary(index)}
                          className="absolute bottom-2 left-2 bg-black/60 text-white text-xs rounded px-2 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ★ {t('admin.properties.form.actions.makePrimary')}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
              <StepNav current="media" />
            </TabsContent>
          </Tabs>
        </CardContent>

        <CardFooter className="flex justify-between">
          <Button type="button" variant="outline" onClick={onCancel}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" disabled={loading || importing || previewOnly}>
            {loading ? (saveProgress && saveProgress.done < saveProgress.total
              ? t('admin.properties.form.save.photos', saveProgress)
              : t('admin.properties.form.actions.saving')) : property ? t('admin.properties.form.actions.update') : t('admin.properties.form.actions.create')}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
};
