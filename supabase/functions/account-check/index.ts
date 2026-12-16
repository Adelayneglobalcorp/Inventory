// Recuperación de contraseña: indica si un correo tiene cuenta en Global 360,
// para que la página "¿Olvidaste tu contraseña?" diga claramente cuándo no existe.
//   POST { email } → { exists: boolean }
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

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
  let email = "";
  try {
    email = String((await req.json())?.email ?? "").trim().toLowerCase();
  } catch { /* cuerpo inválido */ }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return json(400, { error: "email" });

  const { data, error } = await admin.from("profiles").select("id").ilike("email", email.replace(/[%_\\]/g, "\\$&")).limit(1);
  if (error) {
    console.error("account-check", error.message);
    return json(500, { error: "lookup" });
  }
  return json(200, { exists: (data?.length ?? 0) > 0 });
});
