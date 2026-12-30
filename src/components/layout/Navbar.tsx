import { useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Building2, LayoutDashboard, Shield, LogOut, User, Calculator, FolderKanban, ClipboardList, HandCoins, LayoutGrid } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { WhatsAppGlyph } from '@/components/icons/WhatsAppGlyph';
import { cn } from '@/lib/utils';

const WHATSAPP_E164 = '19549070540';
const WHATSAPP_HREF = `https://wa.me/${WHATSAPP_E164}`;
const WHATSAPP_DISPLAY = '+19549070540';

const Navbar = () => {
  const { t, i18n } = useTranslation();
  const { user, role, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const links = [
    { to: '/dashboard', label: t('nav.dashboard'), shortLabel: t('nav.shortDashboard'), icon: LayoutDashboard },
    { to: '/properties', label: t('nav.properties'), shortLabel: t('nav.properties'), icon: Building2 },
    { to: '/calculator', label: t('nav.calculator'), shortLabel: t('nav.calculator'), icon: Calculator },
    { to: '/project-manager', label: t('nav.projectManager'), shortLabel: t('nav.shortProjects'), icon: ClipboardList },
    { to: '/deals', label: t('nav.deals'), shortLabel: t('nav.deals'), icon: FolderKanban },
    { to: '/financing', label: t('nav.financing'), shortLabel: t('nav.shortFinancing'), icon: HandCoins },
    ...(role === 'admin' ? [{ to: '/admin', label: t('nav.admin'), shortLabel: t('nav.admin'), icon: Shield }] : []),
  ];
  const isActive = (path: string) => pathname === path || (path === '/project-manager' && pathname.startsWith('/project-manager/'));
  const activeTo = links.find((l) => isActive(l.to))?.to;
  // En el celular: 4 módulos siempre a mano y el resto en «Más»
  const tabs = links.slice(0, 4);
  const rest = links.slice(4);
  const restActive = rest.some((l) => isActive(l.to));

  // La pastilla dorada se desliza hasta el módulo activo
  const track = useRef<HTMLDivElement>(null);
  const [marker, setMarker] = useState<{ left: number; width: number } | null>(null);
  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => {
      const active = el.querySelector<HTMLElement>('[aria-current="page"]');
      setMarker(active?.offsetWidth ? { left: active.offsetLeft, width: active.offsetWidth } : null);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeTo, i18n.resolvedLanguage, role]);

  const tab = 'flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[10px] font-semibold tracking-tight min-[400px]:text-[11px] transition duration-300 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary';

  return (
    <>
      <nav className="sticky top-0 z-40 border-b border-white/[0.07] bg-background/75 backdrop-blur-2xl" aria-label={t('nav.navigation')}>
        <div className="mx-auto flex h-[72px] w-full max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-5 lg:px-7">
          <Link to="/properties" className="flex shrink-0 items-center rounded-lg transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label="Global 360 by Adelayne Global Corp">
            <img src="/logo.png" alt="Global 360 by Adelayne Global Corp" className="h-14 w-auto max-w-[140px] object-contain" />
          </Link>

          <div ref={track} className="relative hidden items-center rounded-full border border-white/[0.08] bg-white/[0.05] p-1 md:flex" aria-label={t('nav.modules')}>
            {marker && <span aria-hidden="true" className="gold-gradient absolute inset-y-1 left-0 rounded-full shadow-[0_6px_20px_rgba(250,199,49,0.28)] transition-[transform,width] duration-500 [transition-timing-function:var(--pp-ease)]" style={{ width: marker.width, transform: `translateX(${marker.left}px)` }} />}
            {links.map((link) => (
              <Tooltip key={link.to} delayDuration={150}>
                <TooltipTrigger asChild>
                  <Link
                    to={link.to}
                    aria-label={link.label}
                    aria-current={isActive(link.to) ? 'page' : undefined}
                    className={cn(
                      'relative flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary xl:px-3',
                      isActive(link.to) ? 'text-primary-foreground' : 'text-slate-300 hover:text-white',
                    )}
                  >
                    <link.icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                    <span className={cn('whitespace-nowrap xl:inline', isActive(link.to) ? 'inline' : 'hidden')}>{link.shortLabel}</span>
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="bottom" sideOffset={12} className="rounded-xl border-white/10 bg-popover px-4 py-2 text-sm font-semibold text-white shadow-2xl">
                  {link.label}
                </TooltipContent>
              </Tooltip>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <LanguageSwitcher />
            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp ${WHATSAPP_DISPLAY}`}
              title={`WhatsApp ${WHATSAPP_DISPLAY}`}
              className="flex h-11 w-11 items-center justify-center rounded-full text-emerald-400 transition-colors hover:bg-white/10"
            >
              <WhatsAppGlyph className="h-6 w-6" />
            </a>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="hidden h-11 w-11 shrink-0 rounded-full border-white/10 bg-white/[0.05] md:inline-flex" aria-label={user?.email || t('nav.role')} title={user?.email || t('nav.role')}>
                  <User className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-[220px] max-w-[280px] rounded-2xl p-2">
                <DropdownMenuItem disabled className="overflow-hidden text-xs text-muted-foreground">
                  <span className="truncate">{user?.email}</span>
                </DropdownMenuItem>
                <DropdownMenuItem disabled className="text-xs text-muted-foreground">
                  {t('nav.role')}: {t(`roles.${role}`, { defaultValue: role || '' })}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleSignOut} className="text-red-400">
                  <LogOut className="mr-2 h-4 w-4" /> {t('nav.signOut')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </nav>

      {/* Celular: barra inferior, como una app */}
      <nav className="glass fixed inset-x-3 bottom-[max(.75rem,env(safe-area-inset-bottom))] z-40 flex rounded-[1.75rem] p-1.5 backdrop-blur-2xl md:hidden" aria-label={t('nav.modules')}>
        {tabs.map((link) => (
          <Link key={link.to} to={link.to} aria-current={isActive(link.to) ? 'page' : undefined} className={cn(tab, isActive(link.to) ? 'gold-gradient text-primary-foreground' : 'text-slate-300')}>
            <link.icon className="h-5 w-5" aria-hidden="true" />
            <span className="max-w-full truncate">{link.shortLabel}</span>
          </Link>
        ))}
        <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
          <SheetTrigger className={cn(tab, restActive ? 'gold-gradient text-primary-foreground' : 'text-slate-300')}>
            <LayoutGrid className="h-5 w-5" aria-hidden="true" />
            <span>{t('nav.more')}</span>
          </SheetTrigger>
          <SheetContent side="bottom" aria-describedby={undefined} className="rounded-t-[2rem] border-white/10 bg-popover px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6">
            <SheetTitle className="text-xl font-bold tracking-tight">{t('nav.more')}</SheetTitle>
            <div className="mt-5 space-y-2">
              {rest.map((link) => (
                <Link key={link.to} to={link.to} onClick={() => setMoreOpen(false)} aria-current={isActive(link.to) ? 'page' : undefined} className={cn('flex min-h-14 items-center gap-3.5 rounded-2xl px-4 font-semibold transition active:scale-[.98]', isActive(link.to) ? 'gold-gradient text-primary-foreground' : 'bg-white/[0.06]')}>
                  <link.icon className="h-5 w-5 shrink-0" aria-hidden="true" />{link.label}
                </Link>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
              <div className="min-w-0 text-sm">
                <p className="truncate">{user?.email}</p>
                <p className="text-xs text-muted-foreground">{t(`roles.${role}`, { defaultValue: role || '' })}</p>
              </div>
              <Button variant="ghost" onClick={handleSignOut} className="shrink-0 text-red-400"><LogOut className="h-4 w-4" /> {t('nav.signOut')}</Button>
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </>
  );
};

export default Navbar;
