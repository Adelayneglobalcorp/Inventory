// Página pública de una propiedad: devuelve el contacto de quien compartió el enlace.
//   POST { ref: id del usuario } → { contact: { name?, email?, phone? } | null }
// Es pública (quien abre el enlace no tiene cuenta). Solo entrega lo que la persona eligió
// publicar (user_metadata.share_contact), nunca los datos de su cuenta, y solo si su acceso sigue activo.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { cleanContact } from "./contact.ts";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, apikey, authorization, x-client-info",
};
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return json(405, { error: "method" });
  let ref = "";
  try {
    ref = String((await req.json())?.ref ?? "").trim();
  } catch { /* cuerpo inválido */ }
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(ref)) return json(400, { error: "ref" });

  const { data: profile, error } = await admin.from("profiles").select("role, is_approved").eq("id", ref).maybeSingle();
  if (error) {
    console.error("share-contact", error.message);
    return json(500, { error: "lookup" });
  }
  if (!profile || (!profile.is_approved && profile.role !== "admin")) return json(200, { contact: null });

  const { data, error: userError } = await admin.auth.admin.getUserById(ref);
  if (userError) {
    console.error("share-contact", userError.message);
    return json(500, { error: "lookup" });
  }
  return json(200, { contact: cleanContact(data.user?.user_metadata?.share_contact) });
});
