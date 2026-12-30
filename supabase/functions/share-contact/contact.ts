// Contacto que un usuario eligió mostrar en los enlaces que comparte.
export interface PublicContact { name?: string; email?: string; phone?: string }

const text = (v: unknown, max: number) => {
  if (typeof v !== "string") return "";
  // deno-lint-ignore no-control-regex
  const clean = v.replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim();
  return clean.length <= max ? clean : "";
};

/** Solo deja pasar nombre, correo y teléfono válidos. `null` si no hay ninguna forma de contacto. */
export function cleanContact(raw: unknown): PublicContact | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const name = text(r.name, 80);
  const email = text(r.email, 254);
  const phone = text(r.phone, 30);
  const digits = phone.replace(/\D/g, "");
  const contact: PublicContact = {};
  if (name) contact.name = name;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) contact.email = email;
  if (/^\+?[\d\s().-]+$/.test(phone) && digits.length >= 10 && digits.length <= 15) contact.phone = phone;
  return contact.email || contact.phone ? contact : null;
}
