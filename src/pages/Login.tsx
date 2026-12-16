import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Calculator, CheckCircle2, ClipboardList, Copy, Home, LogIn, Mail, MessageCircle, User, UserPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PhoneInputField } from '@/components/PhoneInputField';
import type { PhoneFieldValue } from '@/components/PhoneInputField';
import { isValidPhoneNumber } from 'libphonenumber-js';
import { cn } from '@/lib/utils';
import { AuthBackground, AuthCard, IconInput, PasswordInput, goldButton, outlineButton } from '@/components/auth/AuthUI';

type Lang = 'es' | 'en';
type Plan = 'vip_495' | 'expedite_995';
const PLANS: Record<Plan, { name: string; amount: number }> = {
  vip_495: { name: 'VIP Investor Package', amount: 495 },
  expedite_995: { name: 'Fix & Flip Expedited Package', amount: 995 },
};
const ZELLE_EMAIL = 'coach@adelayneprieto.com';
const ZELLE_QR = 'https://files.leadconnectorhq.com/file/6afce0b6fdf6b54fd7a58b94/zelle-adelayne-global-corp-1.png';
const WHATSAPP = '19549070540';
const WHATSAPP_LABEL = '+1 (954) 907-0540';

const Login = () => {
  const { t, i18n } = useTranslation();
  const { signIn, signUp, signOut } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [loading, setLoading] = useState(false);
  const [remember, setRemember] = useState(() => {
    try { return localStorage.getItem('g360_remember') !== '0'; } catch { return true; }
  });

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signUpForm, setSignUpForm] = useState<{
    email: string; password: string; fullName: string; phone: PhoneFieldValue | undefined; language: Lang | '';
  }>({ email: '', password: '', fullName: '', phone: undefined, language: '' });
  const [languageError, setLanguageError] = useState(false);
  const [plan, setPlan] = useState<Plan | ''>('');
  const [planError, setPlanError] = useState(false);
  const [smsConsent, setSmsConsent] = useState(false);
  const [paying, setPaying] = useState<{ email: string; plan: Plan } | null>(null);

  // Cuenta pendiente (p. ej. pago VIP por Zelle sin confirmar): se cerró la sesión y aquí se explica por qué.
  useEffect(() => {
    let pending = false;
    try { pending = sessionStorage.getItem('g360_pending') === '1'; sessionStorage.removeItem('g360_pending'); } catch { /* noop */ }
    if (pending) toast.error(t('authErrors.pending'), { duration: 12000 });
  }, [t]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      localStorage.setItem('g360_remember', remember ? '1' : '0');
      sessionStorage.setItem('g360_session_alive', '1');
    } catch { /* almacenamiento no disponible */ }
    const { error } = await signIn(loginForm.email, loginForm.password);
    setLoading(false);
    if (error) {
      toast.error(t('login.loginFailed') + error.message);
    } else {
      toast.success(t('login.loginSuccess'));
      navigate('/');
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plan) {
      setPlanError(true);
      toast.error(t('login.planRequired'));
      return;
    }
    if (!signUpForm.language) {
      setLanguageError(true);
      toast.error(t('login.languageRequired'));
      return;
    }
    if (!signUpForm.phone || !isValidPhoneNumber(signUpForm.phone)) {
      toast.error(t('login.phoneInvalid'));
      return;
    }
    setLoading(true);
    const { error } = await signUp(signUpForm.email, signUpForm.password, signUpForm.fullName, {
      phone: signUpForm.phone,
      language: signUpForm.language,
      plan,
      smsConsent,
    });
    if (error) {
      setLoading(false);
      toast.error(t('login.signUpFailed') + error.message);
      return;
    }
    void i18n.changeLanguage(signUpForm.language);
    // La cuenta queda pendiente hasta confirmar el pago: se cierra la sesión y se muestran los datos de Zelle.
    await signOut();
    try { sessionStorage.removeItem('g360_pending'); } catch { /* noop */ }
    setLoading(false);
    setPaying({ email: signUpForm.email.trim(), plan });
  };

  const copyZelle = async () => {
    try { await navigator.clipboard.writeText(ZELLE_EMAIL); toast.success(t('login.payCopied')); } catch { /* noop */ }
  };

  const chooseLanguage = (language: Lang) => {
    setSignUpForm((f) => ({ ...f, language }));
    setLanguageError(false);
    void i18n.changeLanguage(language);
  };

  return (
    <AuthBackground>
      <div className="relative z-10 mx-auto grid min-h-screen max-w-7xl grid-cols-1 items-center gap-10 px-4 py-20 sm:px-8 lg:grid-cols-[1.25fr_1fr] lg:py-10">
        {/* Columna izquierda: marca y propuesta */}
        <section className="order-2 lg:order-1">
          <img src="/global360-dark.png" alt="Global 360 by Adelayne Global Corp" className="mx-auto hidden h-36 w-auto drop-shadow-xl lg:mx-0 lg:block" />
          <h1 className="mt-6 text-center font-[Montserrat] text-3xl font-light leading-tight sm:text-5xl lg:text-left">
            {t('login.heroTitle1')}
            <span className="mt-1 block font-extrabold italic text-transparent bg-clip-text bg-gradient-to-r from-[#f3d488] via-[#d9ad4f] to-[#b8862d]">
              {t('login.heroTitle2')}
            </span>
          </h1>
          <div className="mx-auto mt-3 h-1 w-56 rounded-full bg-gradient-to-r from-transparent via-gold-500 to-transparent lg:mx-0" />
          <p className="mx-auto mt-5 max-w-xl text-center text-base text-white/80 sm:text-lg lg:mx-0 lg:text-left">{t('login.heroSubtitle')}</p>

          <div className="relative mt-7 overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
            <img src="/login-before-after.webp" alt="" className="block h-auto w-full" />
            <span className="absolute bottom-3 left-3 rounded-full border border-white/40 bg-black/55 px-4 py-1 text-xs font-bold tracking-wider sm:text-sm">{t('login.before')}</span>
            <span className="absolute bottom-3 right-3 rounded-full bg-gradient-to-r from-[#f3d488] to-[#d9ad4f] px-4 py-1 text-xs font-bold tracking-wider text-[#0b1730] sm:text-sm">{t('login.after')}</span>
          </div>

          <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-white/85 lg:justify-start">
            <li className="flex items-center gap-2"><Home className="h-5 w-5 text-gold-400" />{t('login.featureInventory')}</li>
            <li className="hidden h-6 w-px bg-white/20 sm:block" aria-hidden="true" />
            <li className="flex items-center gap-2"><Calculator className="h-5 w-5 text-gold-400" />{t('login.featureCalculator')}</li>
            <li className="hidden h-6 w-px bg-white/20 sm:block" aria-hidden="true" />
            <li className="flex items-center gap-2"><ClipboardList className="h-5 w-5 text-gold-400" />{t('login.featurePM')}</li>
          </ul>
        </section>

        {/* Columna derecha: tarjeta de acceso */}
        <section className="order-1 lg:order-2">
          <img src="/global360-dark.png" alt="Global 360 by Adelayne Global Corp" className="mx-auto mb-6 h-28 w-auto drop-shadow-xl lg:hidden" />
          <AuthCard>
            {paying ? (
              <div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-9 w-9 shrink-0 text-emerald-400" />
                  <div>
                    <h2 className="font-[Montserrat] text-xl font-bold sm:text-2xl">{t('login.payTitle')}</h2>
                    <p className="text-sm text-white/75">{PLANS[paying.plan].name} · ${PLANS[paying.plan].amount}</p>
                  </div>
                </div>
                <p className="mt-4 text-white/85">{t('login.payText')}</p>
                <div className="mt-4 flex flex-col items-center gap-4 rounded-2xl border border-white/15 bg-white/5 p-4 sm:flex-row">
                  <img src={ZELLE_QR} alt="Zelle QR · Adelayne Global Corp" className="h-36 w-36 rounded-xl bg-white p-1" />
                  <div className="w-full min-w-0">
                    <p className="text-xs uppercase tracking-wider text-white/60">{t('login.payZelleEmail')}</p>
                    <p className="break-all font-semibold">{ZELLE_EMAIL}</p>
                    <button type="button" onClick={() => void copyZelle()} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-400 hover:text-gold-300">
                      <Copy className="h-4 w-4" />{t('login.payCopy')}
                    </button>
                  </div>
                </div>
                <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-sm text-white/85">
                  <li>{t('login.payStep1')}</li>
                  <li>{t('login.payStep2', { amount: `$${PLANS[paying.plan].amount}` })}</li>
                  <li>{t('login.payStep3', { phone: WHATSAPP_LABEL })}</li>
                </ol>
                <a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t('login.payWaText', { plan: PLANS[paying.plan].name, amount: `$${PLANS[paying.plan].amount}`, email: paying.email }))}`}
                  target="_blank" rel="noopener noreferrer"
                  className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] font-semibold text-white hover:bg-[#1ebe5b]">
                  <MessageCircle className="h-5 w-5" />{t('login.payWhatsapp')}
                </a>
                <p className="mt-4 text-center text-xs text-white/60">{t('login.payNote', { email: paying.email })}</p>
                <button type="button" onClick={() => { setPaying(null); setMode('login'); }} className="mx-auto mt-4 block text-sm font-semibold text-gold-400 hover:text-gold-300">
                  {t('login.backToLogin')}
                </button>
              </div>
            ) : mode === 'login' ? (
              <>
                <div className="text-center">
                  <h2 className="font-[Montserrat] text-2xl font-bold sm:text-3xl">{t('login.welcomeTitle')}</h2>
                  <p className="mt-1.5 text-white/75">{t('login.welcomeSubtitle')}</p>
                </div>
                <form onSubmit={handleLogin} className="mt-7 space-y-4">
                  <IconInput icon={Mail} id="login-email" type="email" autoComplete="email" placeholder={t('login.email')}
                    value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} required />
                  <PasswordInput id="login-password" autoComplete="current-password" placeholder={t('login.password')}
                    value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} required />
                  <div className="flex items-center justify-between text-sm">
                    <label className="flex cursor-pointer items-center gap-2 text-white/85">
                      <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)}
                        className="h-4 w-4 rounded border-white/40 bg-transparent accent-[#d9ad4f]" />
                      {t('login.remember')}
                    </label>
                    <button type="button" onClick={() => navigate('/forgot-password')} className="text-gold-400 hover:text-gold-300">
                      {t('login.forgotPassword')}
                    </button>
                  </div>
                  <Button type="submit" disabled={loading} className={goldButton}>
                    <LogIn className="h-5 w-5" />{loading ? t('login.signingIn') : t('login.signIn')}
                  </Button>
                </form>
                <div className="my-6 h-px bg-white/15" />
                <Button type="button" variant="outline" onClick={() => setMode('signup')}
                  className={outlineButton}>
                  <UserPlus className="h-5 w-5" />{t('login.signUp')}
                </Button>
              </>
            ) : (
              <>
                <div className="text-center">
                  <h2 className="font-[Montserrat] text-2xl font-bold">{t('login.createTitle')}</h2>
                  <p className="mt-1.5 text-white/75">{t('login.createSubtitle')}</p>
                </div>
                <form onSubmit={handleSignUp} className="mt-6 space-y-4">
                  <fieldset>
                    <legend className="mb-2 text-sm font-semibold text-white/90">{t('login.planLabel')} <span className="text-gold-400">*</span></legend>
                    <div className="grid gap-3" role="radiogroup" aria-required="true">
                      {(Object.keys(PLANS) as Plan[]).map((p) => (
                        <button key={p} type="button" role="radio" aria-checked={plan === p} onClick={() => { setPlan(p); setPlanError(false); }}
                          className={cn('flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors',
                            plan === p ? 'border-gold-500 bg-gold-500/15' : 'border-white/15 bg-white/5 hover:border-white/35',
                            planError && !plan && 'border-red-400')}>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-white">{PLANS[p].name}</span>
                            <span className="block text-xs text-white/65">{t(p === 'vip_495' ? 'login.planVipDesc' : 'login.planExpDesc')}</span>
                          </span>
                          <span className={cn('shrink-0 font-[Montserrat] text-lg font-bold', plan === p ? 'text-gold-300' : 'text-white/85')}>${PLANS[p].amount}</span>
                        </button>
                      ))}
                    </div>
                    {planError && !plan && <p className="mt-1.5 text-xs text-red-300">{t('login.planRequired')}</p>}
                  </fieldset>
                  <fieldset>
                    <legend className="mb-2 text-sm font-semibold text-white/90">{t('login.languageLabel')} <span className="text-gold-400">*</span></legend>
                    <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-required="true">
                      {(['es', 'en'] as Lang[]).map((l) => (
                        <button key={l} type="button" role="radio" aria-checked={signUpForm.language === l} onClick={() => chooseLanguage(l)}
                          className={cn('h-12 rounded-xl border text-sm font-semibold transition-colors',
                            signUpForm.language === l ? 'border-gold-500 bg-gold-500/15 text-gold-300' : 'border-white/15 bg-white/5 text-white/85 hover:border-white/35',
                            languageError && !signUpForm.language && 'border-red-400')}>
                          {l === 'es' ? t('login.languageEs') : t('login.languageEn')}
                        </button>
                      ))}
                    </div>
                    {languageError && !signUpForm.language && <p className="mt-1.5 text-xs text-red-300">{t('login.languageRequired')}</p>}
                  </fieldset>
                  <IconInput icon={User} id="signup-name" autoComplete="name" placeholder={t('login.fullName')}
                    value={signUpForm.fullName} onChange={(e) => setSignUpForm({ ...signUpForm, fullName: e.target.value })} required />
                  <IconInput icon={Mail} id="signup-email" type="email" autoComplete="email" placeholder={t('login.email')}
                    value={signUpForm.email} onChange={(e) => setSignUpForm({ ...signUpForm, email: e.target.value })} required />
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-phone" className="text-sm text-white/90">{t('login.phone')}</Label>
                    <PhoneInputField id="signup-phone" value={signUpForm.phone} onChange={(phone) => setSignUpForm({ ...signUpForm, phone })}
                      disabled={loading} placeholder={t('login.phonePlaceholder')} />
                  </div>
                  <PasswordInput id="signup-password" autoComplete="new-password" placeholder={t('uiFixes.passwordMin')} minLength={6}
                    value={signUpForm.password} onChange={(e) => setSignUpForm({ ...signUpForm, password: e.target.value })} required />
                  <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-white/70">
                    <input type="checkbox" checked={smsConsent} onChange={(e) => setSmsConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/40 bg-transparent accent-[#d9ad4f]" />
                    <span>
                      {t('login.smsConsent')}{' '}
                      <a href="/legal/privacidad.html" target="_blank" rel="noopener noreferrer" className="text-gold-400 underline">{t('login.privacy')}</a>
                      {' · '}
                      <a href="/legal/terminos.html" target="_blank" rel="noopener noreferrer" className="text-gold-400 underline">{t('login.smsTerms')}</a>
                    </span>
                  </label>
                  <Button type="submit" disabled={loading} className={goldButton}>
                    <UserPlus className="h-5 w-5" />{loading ? t('login.creating') : t('login.signUp')}
                  </Button>
                </form>
                <p className="mt-6 text-center text-sm text-white/75">
                  {t('login.haveAccount')}{' '}
                  <button type="button" onClick={() => setMode('login')} className="font-semibold text-gold-400 hover:text-gold-300">{t('login.goSignIn')}</button>
                </p>
              </>
            )}
          </AuthCard>
        </section>
      </div>
    </AuthBackground>
  );
};

export default Login;
