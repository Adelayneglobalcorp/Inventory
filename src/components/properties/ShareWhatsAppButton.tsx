// Compartir por WhatsApp: antes de abrirlo, la persona elige qué datos de contacto suyos
// verá quien abra el enlace (nombre, correo, teléfono). Quedan guardados para la próxima vez.
import { useState, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2, Mail, Phone, User } from 'lucide-react';
import { toast } from 'sonner';
import type { Property } from '@/types/property';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { WhatsAppGlyph } from '@/components/icons/WhatsAppGlyph';
import { whatsappShareUrl } from '@/lib/publicProperty';
import { loadContactForm, saveContact, validEmail, validPhone, type ContactField, type ContactForm, type PublicContact } from '@/lib/shareContact';

const FIELDS: { key: ContactField; icon: typeof User; type: string; autoComplete: string }[] = [
  { key: 'name', icon: User, type: 'text', autoComplete: 'name' },
  { key: 'phone', icon: Phone, type: 'tel', autoComplete: 'tel' },
  { key: 'email', icon: Mail, type: 'email', autoComplete: 'email' },
];

export const ShareWhatsAppButton = ({ property, className, children }: { property: Property; className?: string; children: ReactNode }) => {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ContactForm | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const labels: Record<ContactField, string> = {
    name: t('publicProperty.contact.name'), phone: t('publicProperty.contact.phone'), email: t('publicProperty.contact.email'),
  };

  const start = async () => {
    setOpen(true);
    setError('');
    setForm(null);
    setLoadFailed(false);
    try {
      const loaded = await loadContactForm();
      if (loaded) setForm(loaded);
      else setLoadFailed(true);
    } catch {
      setLoadFailed(true);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!form) return;
    const { values, visible } = form;
    const contact: PublicContact = {};
    for (const { key } of FIELDS) if (visible[key] && values[key].trim()) contact[key] = values[key].trim();
    if (!contact.phone && !contact.email) return setError(t('publicProperty.contact.needOne'));
    if (contact.phone && !validPhone(contact.phone)) return setError(t('publicProperty.contact.badPhone'));
    if (contact.email && !validEmail(contact.email)) return setError(t('publicProperty.contact.badEmail'));

    setError('');
    setSaving(true);
    // La pestaña se abre ya, con el clic: si se abre después de guardar, el navegador la bloquea.
    const tab = window.open('', '_blank');
    if (tab) tab.opener = null;
    try {
      await saveContact(contact);
      const url = whatsappShareUrl(property, t, i18n.resolvedLanguage === 'es' ? 'es' : 'en', form.userId);
      if (tab) tab.location.href = url;
      else window.location.href = url;
      setOpen(false);
    } catch (err) {
      console.error('Error saving share contact:', err);
      tab?.close();
      toast.error(t('publicProperty.contact.saveError'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <button type="button" onClick={() => void start()} aria-label={t('publicProperty.shareWhatsApp')} title={t('publicProperty.shareWhatsApp')} className={className}>
        {children}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92vh] w-[95vw] max-w-md overflow-y-auto rounded-2xl p-5 sm:p-6">
          <DialogHeader className="pr-6 text-left">
            <DialogTitle>{t('publicProperty.contact.dialogTitle')}</DialogTitle>
            <DialogDescription>{t('publicProperty.contact.dialogText')}</DialogDescription>
          </DialogHeader>

          {loadFailed ? (
            <div className="space-y-4 py-4 text-sm">
              <p>{t('publicProperty.contact.loadError')}</p>
              <Button type="button" variant="outline" onClick={() => void start()}>{t('publicProperty.retry')}</Button>
            </div>
          ) : !form ? (
            <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-4">
              {FIELDS.map(({ key, icon: Icon, type, autoComplete }) => {
                const id = `share-${key}-${property.id}`;
                return (
                  <div key={key} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <Label htmlFor={id} className="flex items-center gap-2"><Icon className="h-4 w-4 text-primary" />{labels[key]}</Label>
                      <label className="flex items-center gap-2 text-xs text-muted-foreground">
                        {form.visible[key] ? t('publicProperty.contact.shown') : t('publicProperty.contact.hidden')}
                        <Switch
                          checked={form.visible[key]}
                          onCheckedChange={(on) => setForm((f) => f && { ...f, visible: { ...f.visible, [key]: on } })}
                          aria-label={t('publicProperty.contact.toggle', { field: labels[key] })}
                        />
                      </label>
                    </div>
                    <Input
                      id={id}
                      type={type}
                      autoComplete={autoComplete}
                      maxLength={key === 'name' ? 80 : key === 'phone' ? 30 : 254}
                      value={form.values[key]}
                      disabled={!form.visible[key]}
                      onChange={(e) => {
                        const { value } = e.target;
                        setForm((f) => f && { ...f, values: { ...f.values, [key]: value } });
                      }}
                      className="h-11 rounded-xl"
                    />
                    {key === 'phone' && form.visible.phone && <p className="text-xs text-muted-foreground">{t('publicProperty.contact.phoneHint')}</p>}
                  </div>
                );
              })}
              <p className="text-xs leading-relaxed text-muted-foreground">{t('publicProperty.contact.privacy')}</p>
              {error && <p role="alert" className="text-sm font-medium text-red-500">{error}</p>}
              <Button type="submit" disabled={saving} className="h-12 w-full gap-2 rounded-xl bg-[#1FA855] text-base font-bold text-white hover:bg-[#188a45]">
                {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <WhatsAppGlyph className="h-5 w-5" />}
                {t('publicProperty.contact.submit')}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
