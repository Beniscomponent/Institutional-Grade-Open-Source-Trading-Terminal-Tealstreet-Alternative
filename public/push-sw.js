/* global self */
/* SchizoTerminal Web Push service worker.
 *
 * Single-purpose: receive `push` events from the news-gateway, render
 * a system notification, and route notification clicks back into the
 * trade app. Registered explicitly (NOT via Next.js / Workbox) from
 * `utils/push/webPush.ts` only after the user opts in via the Price
 * Alerts → Settings checkbox.
 *
 * Payload shape (set in news-gateway/src/alerts/web_push.rs):
 *   { title: string, body: string, tag: string, url: string }
 *
 * Keep this file dependency-free vanilla JS — the SW runtime has no
 * bundler and a syntax error here breaks every push for every user
 * silently.
 */

self.addEventListener('install', (event) => {
  // Take over fast — the user just opted in and expects pushes to
  // start flowing. `skipWaiting` skips the default "wait until all
  // tabs close" gate that otherwise leaves the new SW dormant.
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  // Claim every open tab so the just-installed SW handles their pushes
  // without requiring a reload.
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  // Defensive: gateway always sends an encrypted JSON payload, but a
  // misconfigured push from a future code path could land empty.
  let payload = {};
  if (event.data) {
    try {
      payload = event.data.json();
    } catch {
      // Fallback to text — at least show *something* rather than dropping.
      payload = { title: 'Schizo Terminal', body: event.data.text() };
    }
  }

  const title = payload.title || 'Schizo Terminal';
  const options = {
    body: payload.body || '',
    icon: '/static/icons/icon-192.png',
    badge: '/static/icons/icon-192.png',
    // `tag` collapses repeats: the OS replaces an existing notification
    // with the same tag instead of stacking N copies. Without this a
    // recurring alert during a sustained price move would pile up.
    tag: payload.tag || 'schizoterminal-price-alert',
    data: { url: payload.url || '/' },
    // `renotify` paired with `tag` makes the OS re-buzz on each new
    // event in the same tag — without it, the second fire of a
    // recurring alert would silently overwrite the first with no
    // sound or vibration.
    renotify: true,
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    (async () => {
      // Reuse an existing tab on the target origin if one exists —
      // opening a new tab on every click ends up with a graveyard of
      // identical /trade tabs.
      const clientsList = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      });
      for (const client of clientsList) {
        try {
          const u = new URL(client.url);
          const t = new URL(targetUrl, client.url);
          if (u.origin === t.origin) {
            client.focus();
            // Navigate the focused tab so the deep link
            // (?openAlerts=1&exchange=...&symbol=...) actually
            // resolves — without this, clicking the notification
            // just refocuses whatever was already open.
            if ('navigate' in client) {
              client.navigate(t.toString()).catch(() => {});
            }
            return;
          }
        } catch {
          // If URL parsing fails on either side, fall through to openWindow.
        }
      }
      await self.clients.openWindow(targetUrl);
    })(),
  );
});
