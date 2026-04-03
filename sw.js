// =============================================
// SERVICE WORKER — Energia Condomínio PWA
// Versão: 1.0.0
// Estratégia: Cache-first com fallback offline
// =============================================

const CACHE_NAME = 'energia-condo-v1';

// ⚠️ AJUSTE esta lista com todos os seus arquivos reais
const CACHE_FILES = [
  '/',
  '/index.html',
  '/css/style.css',
  '/js/data.js',
  '/js/app.js',
  '/pages/vencimentos.html',
  '/pages/leituras.html',
  '/pages/historico.html',
  '/pages/insights.html',
  '/pages/alertas.html',
  '/pages/faq.html',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/offline.html',
  // Dependência externa — CDN Chart.js
  'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js'
];

// ── INSTALL: pré-cacheia todos os arquivos ──────────────────
self.addEventListener('install', event => {
  console.log('[SW] Instalando...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('[SW] Cacheando arquivos da aplicação');
        // Cacheia arquivos locais; tolera falha em CDN para não bloquear install
        const local = CACHE_FILES.filter(f => !f.startsWith('http'));
        const external = CACHE_FILES.filter(f => f.startsWith('http'));
        return cache.addAll(local).then(() =>
          Promise.allSettled(external.map(url => cache.add(url)))
        );
      })
      .then(() => self.skipWaiting())
  );
});

// ── ACTIVATE: remove caches antigos ────────────────────────
self.addEventListener('activate', event => {
  console.log('[SW] Ativando...');
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => {
            console.log('[SW] Removendo cache antigo:', key);
            return caches.delete(key);
          })
      )
    ).then(() => self.clients.claim())
  );
});

// ── FETCH: Cache-first, fallback para rede, depois offline ──
self.addEventListener('fetch', event => {
  // Ignora requests que não são GET
  if (event.request.method !== 'GET') return;

  // Ignora requests de extensões de browser
  if (!event.request.url.startsWith('http')) return;

  event.respondWith(
    caches.match(event.request)
      .then(cached => {
        if (cached) {
          // Revalida em background (stale-while-revalidate)
          fetch(event.request)
            .then(fresh => {
              if (fresh && fresh.status === 200) {
                caches.open(CACHE_NAME)
                  .then(cache => cache.put(event.request, fresh.clone()));
              }
            })
            .catch(() => {}); // falha silenciosa se offline
          return cached;
        }

        // Não está em cache — tenta a rede
        return fetch(event.request)
          .then(response => {
            if (!response || response.status !== 200) return response;
            const clone = response.clone();
            caches.open(CACHE_NAME)
              .then(cache => cache.put(event.request, clone));
            return response;
          })
          .catch(() => {
            // Offline e não cacheado — retorna página offline para navegação HTML
            if (event.request.destination === 'document') {
              return caches.match('/offline.html');
            }
          });
      })
  );
});

// ── PUSH NOTIFICATIONS (opcional, para alertas futuros) ────
self.addEventListener('push', event => {
  if (!event.data) return;
  const data = event.data.json();
  self.registration.showNotification(data.title || 'Energia Condomínio', {
    body: data.body || '',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    data: { url: data.url || '/' }
  });
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data.url)
  );
});
