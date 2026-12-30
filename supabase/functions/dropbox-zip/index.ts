// Importar propiedad desde WhatsApp: convierte el link público de una carpeta de
// Dropbox en la URL directa de su .zip.
// El navegador no puede seguir el primer salto (www.dropbox.com no da CORS), pero el
// destino (*.dl.dropboxusercontent.com) sí; por eso aquí solo se resuelve la redirección
// y el navegador descarga el .zip directo. Sin llave de Dropbox.
//   POST { url }  →  { zipUrl, name }
// Requiere sesión iniciada (verify_jwt por defecto).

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

  let url: URL;
  try {
    const body = await req.json();
    url = new URL(String(body.url ?? "").trim());
  } catch {
    return json(400, { error: "bad_url" });
  }
  // Solo carpetas compartidas de Dropbox
  if (!/^(www\.)?dropbox\.com$/i.test(url.hostname) || !/^\/(scl\/fo|sh)\//.test(url.pathname)) {
    return json(400, { error: "not_dropbox_folder" });
  }
  url.protocol = "https:";
  url.hostname = "www.dropbox.com";
  url.searchParams.set("dl", "1");

  let res: Response;
  try {
    res = await fetch(url.toString(), { redirect: "manual", headers: { "User-Agent": "Mozilla/5.0" } });
  } catch {
    return json(502, { error: "dropbox_unreachable" });
  }
  const loc = res.headers.get("location");
  if (!loc) return json(404, { error: "folder_not_found", status: res.status });

  const target = new URL(loc, url);
  if (!/\.dropboxusercontent\.com$/i.test(target.hostname)) {
    return json(404, { error: "folder_not_public" });
  }
  target.hash = "";
  const name = decodeURIComponent(url.pathname.split("/").pop() || "");
  return json(200, { zipUrl: target.toString(), name });
});
