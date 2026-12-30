import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail, Phone } from 'lucide-react';
import { WhatsAppGlyph } from '@/components/icons/WhatsAppGlyph';
import { phoneDigits, type PublicContact } from '@/lib/shareContact';
import { cn } from '@/lib/utils';

const pill = 'group flex min-h-14 w-full min-w-0 items-center gap-3.5 rounded-2xl px-5 py-3 text-base font-semibold transition duration-300 active:scale-[.98] [&_svg]:h-5 [&_svg]:w-5 [&_svg]:shrink-0';

/** Enlaces directos a la persona que compartió la propiedad. */
export const useContactLinks = (contact: PublicContact | null, zone: string, url: string) => {
  const { t } = useTranslation();
  if (!contact) return null;
  const { name, phone, email } = contact;
  const message = `${name ? t('publicProperty.contact.hello', { name }) : t('publicProperty.contact.helloNoName')} ${t('publicProperty.contact.interested', { zone })}\n${url}`;
  const digits = phone ? phoneDigits(phone) : '';
  return {
    whatsapp: phone ? `https://api.whatsapp.com/send?phone=${digits}&text=${encodeURIComponent(message)}` : null,
    call: phone ? `tel:+${digits}` : null,
    mail: email ? `mailto:${email}?subject=${encodeURIComponent(t('publicProperty.messageTitle', { zone }))}&body=${encodeURIComponent(message)}` : null,
  };
};
export type ContactLinks = NonNullable<ReturnType<typeof useContactLinks>>;

/** Con quién hablar si interesa la propiedad; sin contacto, invita a solicitar acceso. */
export const ContactSection = ({ contact, links, backdrop }: { contact: PublicContact | null; links: ContactLinks | null; backdrop: string }) => {
  const { t } = useTranslation();
  return (
    <div className="relative isolate overflow-hidden rounded-[2rem] bg-[#071226] text-white sm:rounded-[2.5rem]">
      <img src={backdrop} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 -z-10 h-full w-full scale-110 object-cover opacity-35 blur-2xl" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#071226]/95 via-[#071226]/80 to-[#12305f]/70" />
      <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-2 lg:gap-14 lg:p-14">
        <div className="min-w-0">
          <h2 className="break-words font-[Montserrat] text-3xl font-bold leading-[1.08] tracking-[-.03em] sm:text-5xl">
            {contact ? (contact.name ? t('publicProperty.talkTo', { name: contact.name }) : t('publicProperty.talkToSender')) : t('publicProperty.wantMore')}
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/80">
            {contact ? t('publicProperty.contact.askNote') : t('publicProperty.addressNote')}
          </p>
        </div>
        <div className="min-w-0 space-y-3">
          {contact && links ? (
            <>
              {links.whatsapp && (
                <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" className={cn(pill, 'bg-[#1FA855] hover:bg-[#1b974c]')}>
                  <WhatsAppGlyph /> <span className="flex-1">{t('publicProperty.contact.byWhatsApp')}</span><ArrowRight className="transition-transform group-hover:translate-x-1" />
                </a>
              )}
              {links.call && <a href={links.call} className={cn(pill, 'bg-white/10 backdrop-blur-md hover:bg-white/20')}><Phone /> <span className="min-w-0 break-words">{contact.phone}</span></a>}
              {links.mail && <a href={links.mail} className={cn(pill, 'bg-white/10 backdrop-blur-md hover:bg-white/20')}><Mail /> <span className="min-w-0 break-all">{contact.email}</span></a>}
            </>
          ) : (
            <Link to="/login" className={cn(pill, 'gold-gradient text-[#0b1730] hover:opacity-90')}>
              <span className="flex-1">{t('publicProperty.access')}</span><ArrowRight className="transition-transform group-hover:translate-x-1" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
