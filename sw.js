/* Service Worker — تطبيق المحامي
 * - تخزين واجهة التطبيق لتفتح بسرعة (الشبكة أولاً للصفحة، الكاش أولاً للملفات الثابتة)
 * - البيانات نفسها لا تُخزَّن هنا: التطبيق أونلاين ويقرأ من Supabase مباشرة
 * - استقبال إشعارات Web Push وفتح التطبيق عند الضغط عليها
 */
const VERSION = '20261212143634'
const CACHE = 'lawdesk-' + VERSION
const PRECACHE = ["./","./assets/index-DivjyYVJ.js","./assets/index-plQLVan7.css","./icons/apple-touch-icon.png","./icons/badge-96.png","./icons/icon-192.png","./icons/icon-512.png","./icons/maskable-512.png","./index.html","./manifest.webmanifest"]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(PRECACHE).catch(() => {})).then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('lawdesk-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return // Supabase والخطوط: من الشبكة مباشرة
  if (url.pathname.endsWith('/config.js') || url.pathname.endsWith('/sw.js')) return // دائماً أحدث نسخة

  // الصفحة: الشبكة أولاً ثم الكاش (يفتح حتى لو انقطع النت لحظياً)
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone()
        caches.open(CACHE).then((c) => c.put('./index.html', copy)).catch(() => {})
        return res
      }).catch(() => caches.match('./index.html'))
    )
    return
  }

  // الملفات الثابتة: الكاش أولاً
  event.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok && (url.pathname.includes('/assets/') || url.pathname.includes('/icons/'))) {
        const copy = res.clone()
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {})
      }
      return res
    }))
  )
})

self.addEventListener('push', (event) => {
  let data = {}
  try { data = event.data ? event.data.json() : {} } catch { data = { body: event.data && event.data.text() } }
  const title = data.title || 'المحامي'
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || '',
      icon: './icons/icon-192.png',
      badge: './icons/badge-96.png',
      dir: 'rtl',
      lang: 'ar',
      tag: data.tag || undefined,
      data: { url: data.url || './' },
      vibrate: [120, 60, 120],
    })
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const target = new URL((event.notification.data && event.notification.data.url) || './', self.registration.scope).href
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((wins) => {
      for (const w of wins) {
        if (w.url.startsWith(self.registration.scope)) { w.focus(); return }
      }
      return self.clients.openWindow(target)
    })
  )
})
