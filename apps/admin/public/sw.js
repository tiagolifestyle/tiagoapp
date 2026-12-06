/* TiagoLifeStyle — notificações no telemóvel (Web Push).
   Só mostra notificações e abre a app ao tocar: não guarda nada em cache,
   por isso não muda a forma como a app carrega nem como se atualiza. */

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }
  const actions = Array.isArray(data.actions) ? data.actions : [];
  const actionUrls = {};
  for (const action of actions) actionUrls[action.action] = action.url;

  event.waitUntil(
    self.registration.showNotification(data.title || "TiagoLifeStyle", {
      body: data.body || "",
      icon: "/icon-192.png",
      tag: data.tag,
      renotify: Boolean(data.tag),
      data: { url: data.url || "/", actionUrls },
      actions: actions.map((action) => ({ action: action.action, title: action.title })),
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const actionUrl = event.action && data.actionUrls ? data.actionUrls[event.action] : null;

  event.waitUntil(
    (async () => {
      // Botão da notificação (ex.: "Renovar" → WhatsApp): abre o link diretamente.
      if (actionUrl) return self.clients.openWindow(actionUrl);

      const target = new URL(data.url || "/", self.location.origin).href;
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of windows) {
        if (new URL(client.url).origin !== self.location.origin) continue;
        await client.focus();
        if ("navigate" in client) {
          try {
            await client.navigate(target);
          } catch {
            // a janela não é controlada por este service worker: fica só em primeiro plano
          }
        }
        return;
      }
      return self.clients.openWindow(target);
    })()
  );
});
