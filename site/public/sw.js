/* Notre château — le petit service de l'app : il reçoit les notifications, même quand l'app est fermée. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
const ack = (etat, tag) => fetch('/api/push/accuse', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ etat, tag: tag || '' }) }).catch(() => {});
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (er) { d = { body: e.data && e.data.text() }; }
  /* la notification s'affiche, puis le téléphone prévient le château qu'elle est bien apparue */
  e.waitUntil(self.registration.showNotification(d.title || 'Notre château', {
    body: d.body || '', icon: '/icon-192.png', badge: '/badge-96.png', tag: d.tag || 'chateau', renotify: true, data: { url: d.url || '/', tag: d.tag || '' },
  }).then(() => ack('affichee', d.tag)));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); ack('touchee', e.notification.data && e.notification.data.tag);
  const url = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) if (new URL(c.url).origin === self.location.origin && 'focus' in c) return c.focus();
    return self.clients.openWindow(url);
  }));
});
