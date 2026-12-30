import { useTranslation } from 'react-i18next';
import { Info } from 'lucide-react';
import { FIGURES_DISCLAIMER } from '@/lib/disclaimer';

/** Aviso sobre cifras estimadas. `compact` = una línea (listados). */
export const FiguresDisclaimer = ({ compact = false }: { compact?: boolean }) => {
  const { i18n } = useTranslation();
  const d = FIGURES_DISCLAIMER[i18n.resolvedLanguage === 'es' ? 'es' : 'en'];
  if (compact) {
    return (
      <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {d.short}
      </p>
    );
  }
  return (
    <div role="note" className="space-y-2 rounded-xl border border-amber-500/40 bg-amber-500/5 p-4 text-xs leading-relaxed text-muted-foreground">
      <p className="flex items-center gap-2 text-sm font-bold text-foreground">
        <Info className="h-4 w-4 shrink-0 text-amber-500" /> {d.title}
      </p>
      <p>{d.variance}</p>
      <p>{d.responsibility}</p>
    </div>
  );
};
