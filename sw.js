// KitDannis: recebe fotos e PDFs mandados pelo "Compartilhar" do celular (ex.: WhatsApp > Compartilhar > KitDannis).
// Não guarda o site em cache: só intercepta o envio do compartilhamento.
const CACHE = "kitdannis-compartilhado";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "POST" || !u.pathname.endsWith("/compartilhar")) return;
  e.respondWith((async () => {
    const destino = new URL("./?compartilhado=1#notas", self.registration.scope).href;
    try {
      const form = await e.request.formData();
      const arq = form.getAll("nota").find(f => f && f.size);
      const texto = ["title", "text", "url"].map(k => form.get(k)).filter(Boolean).join("\n");
      const c = await caches.open(CACHE);
      await Promise.all((await c.keys()).map(k => c.delete(k)));
      if (arq) await c.put("compartilhado/arquivo", new Response(arq, { headers: { "content-type": arq.type || "application/octet-stream", "x-nome": encodeURIComponent(arq.name || "") } }));
      else if (texto) await c.put("compartilhado/texto", new Response(texto, { headers: { "content-type": "text/plain;charset=utf-8" } }));
    } catch (err) { console.warn(err); }
    return Response.redirect(destino, 303);
  })());
});
