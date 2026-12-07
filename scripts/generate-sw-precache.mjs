import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const DIST_DIR = path.resolve(process.cwd(), 'dist');

function walkFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else {
      results.push(fullPath);
    }
  }
  return results;
}

const allFiles = walkFiles(DIST_DIR);
const precacheUrls = new Set(['./']);

for (const filePath of allFiles) {
  const rel = path.relative(DIST_DIR, filePath).replace(/\\/g, '/');

  // Skip service worker itself, sitemap XMLs, and 404
  if (
    rel === 'sw.js' ||
    rel === '404.html' ||
    rel.startsWith('sitemap') ||
    rel === 'robots.txt'
  ) {
    continue;
  }

  // Only include woff2 fonts (skip legacy woff duplicates to keep offline download lean)
  if (rel.endsWith('.woff')) {
    continue;
  }

  if (rel === 'index.html') {
    precacheUrls.add('./');
  } else if (rel.endsWith('/index.html')) {
    precacheUrls.add(`./${rel.slice(0, -'index.html'.length)}`);
  } else {
    precacheUrls.add(`./${rel}`);
  }
}

const sortedUrls = Array.from(precacheUrls).sort();
const hash = crypto
  .createHash('sha256')
  .update(sortedUrls.join('\n'))
  .digest('hex')
  .slice(0, 10);

const cacheVersion = `ccna-hub-offline-${hash}`;

const swSource = `// Auto-generated full-site offline Service Worker (${sortedUrls.length} assets)
const CACHE_VERSION = ${JSON.stringify(cacheVersion)};
const PRECACHE_URLS = ${JSON.stringify(sortedUrls, null, 2)};

async function precacheInBatches(cache, urls, batchSize = 12) {
  for (let i = 0; i < urls.length; i += batchSize) {
    const batch = urls.slice(i, i + batchSize);
    await Promise.all(
      batch.map((url) =>
        cache.add(new Request(url, { cache: 'reload' })).catch(() => {
          // Ignore individual transient failures so install still succeeds
        })
      )
    );
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => precacheInBatches(cache, PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_VERSION)
            .map((staleKey) => caches.delete(staleKey))
        )
      )
      .then(() => self.clients.claim())
      .then(() =>
        self.clients.matchAll({ includeUncontrolled: true }).then((clients) => {
          for (const client of clients) {
            client.postMessage({ type: 'CCNA_OFFLINE_READY', count: PRECACHE_URLS.length });
          }
        })
      )
  );
});

async function matchFromCache(request) {
  const cache = await caches.open(CACHE_VERSION);
  const direct = await cache.match(request, { ignoreSearch: true });
  if (direct) return direct;

  // Normalize trailing slash for Astro static routes
  const url = new URL(request.url);
  if (!url.pathname.endsWith('/') && !url.pathname.includes('.')) {
    const withSlash = await cache.match(url.origin + url.pathname + '/', { ignoreSearch: true });
    if (withSlash) return withSlash;
  }

  return null;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    matchFromCache(request).then((cached) => {
      if (cached) return cached;

      return fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match('./'));
    })
  );
});
`;

fs.writeFileSync(path.join(DIST_DIR, 'sw.js'), swSource, 'utf-8');
console.log(
  `Generated dist/sw.js (${cacheVersion}) precaching ${sortedUrls.length} URLs for 100% offline browsing.`
);
