/* Cache only anonymous static manual audit HTML and immutable build assets. */
const CACHE = "wageguard-offline-v1";
const shell = new URL("/audit", self.location.origin);
const assetURL = value => new URL(value, self.location.origin);

function staticAsset(url) {
  return url.origin === self.location.origin && url.pathname.startsWith("/_next/static/") && !url.search;
}

async function staticResponse(cache, url) {
  const hit = await cache.match(url.href);
  if (hit) return hit;
  const fresh = await fetch(url.href, { credentials: "omit", redirect: "error" });
  if (fresh.ok && !/private|no-store/i.test(fresh.headers.get("cache-control") ?? "")) {
    await cache.put(url.href, fresh.clone());
  }
  return fresh;
}

let warming;
function warmAudit() {
  return warming ??= (async () => {
    const cache = await caches.open(CACHE);
    const response = await fetch(shell.href, { credentials: "omit", redirect: "error", headers: { Accept: "text/html" } });
    if (!response.ok || /private|no-store/i.test(response.headers.get("cache-control") ?? "")) return;
    const html = await response.clone().text();
    const assets = [...new Set([...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(match => match[1]))]
      .map(assetURL).filter(staticAsset);
    if (!assets.length) return;
    await Promise.all(assets.map(async url => {
      const asset = await staticResponse(cache, url);
      if (!asset.ok) throw new Error("Static resource unavailable");
      if (url.pathname.endsWith(".css")) {
        const css = await asset.text();
        const fonts = [...new Set([...css.matchAll(/url\(["']?([^"'()]+)["']?\)/g)].map(match => match[1]))]
          .map(value => new URL(value, url)).filter(url => staticAsset(url) && /\.woff2?$/.test(url.pathname));
        await Promise.all(fonts.map(font => staticResponse(cache, font)));
      }
    }));
    await cache.put(shell.href, response);
  })().catch(() => {}).finally(() => { warming = undefined; });
}

self.addEventListener("install", event => event.waitUntil(warmAudit().then(() => self.skipWaiting())));
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));
self.addEventListener("message", event => {
  if (event.data === "warm-manual-audit") event.waitUntil(warmAudit());
});
self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (staticAsset(url)) {
    event.respondWith(caches.open(CACHE).then(cache => staticResponse(cache, url)));
    return;
  }
  if (url.origin !== self.location.origin || request.mode !== "navigate") return;
  event.respondWith(fetch(request).catch(async () => {
    const cached = await caches.match(shell.href, { cacheName: CACHE });
    if (cached && url.pathname === shell.pathname) return cached;
    if (cached) return Response.redirect(shell.href, 302);
    return new Response("WageGuard is offline. Open the manual audit once while online to prepare this device.", {
      status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }));
});
