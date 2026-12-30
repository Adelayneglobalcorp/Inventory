// Contacto público de quien comparte una propiedad. Cada usuario decide qué mostrar
// (nombre, correo, teléfono); se guarda en su cuenta y sirve para todos sus enlaces.
import { supabase } from '@/lib/supabase';

export interface PublicContact { name?: string; email?: string; phone?: string }
export type ContactField = keyof PublicContact;
export interface ContactForm { userId: string; values: Record<ContactField, string>; visible: Record<ContactField, boolean> }

export const phoneDigits = (phone: string) => {
  const digits = phone.replace(/\D/g, '');
  // Sin «+» y con 10 dígitos se toma como número de EE. UU.
  return !phone.trim().startsWith('+') && digits.length === 10 ? `1${digits}` : digits;
};
export const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) && v.trim().length <= 254;
export const validPhone = (v: string) => {
  const digits = v.replace(/\D/g, '');
  // Los números de EE. UU. (código 1) tienen exactamente 11 dígitos con el código.
  if (digits.startsWith('1') && digits.length !== 11) return false;
  return /^\+?[\d\s().-]+$/.test(v.trim()) && v.trim().length <= 30 && digits.length >= 10 && digits.length <= 15;
};

/** Datos para la ventana: lo último que publicó o, la primera vez, los de su cuenta. */
export async function loadContactForm(): Promise<ContactForm | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('full_name, email, phone').eq('id', user.id).maybeSingle();
  const saved = user.user_metadata?.share_contact as PublicContact | undefined;
  const account = { name: profile?.full_name || '', email: profile?.email || user.email || '', phone: profile?.phone || '' };
  return {
    userId: user.id,
    values: { name: saved?.name || account.name, email: saved?.email || account.email, phone: saved?.phone || account.phone },
    visible: saved
      ? { name: !!saved.name, email: !!saved.email, phone: !!saved.phone }
      : { name: true, email: true, phone: true },
  };
}

export async function saveContact(contact: PublicContact): Promise<void> {
  const { error } = await supabase.auth.updateUser({ data: { share_contact: contact } });
  if (error) throw new Error(error.message);
}

export async function getSharedContact(ref: string): Promise<PublicContact | null> {
  const { data, error } = await supabase.functions.invoke('share-contact', { body: { ref } });
  if (error) throw new Error(error.message);
  return data?.contact ?? null;
}
