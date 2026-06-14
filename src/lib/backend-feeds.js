// src/lib/backend-feeds.js
//
// Fetches feeds (sitemaps, catalog) that live at the backend web root —
// NOT under the /api/v1 prefix that LARAVEL_BASE_URL points at.
//
// IMPORTANT — why these fetches use `cache: "no-store"` and NOT
// `next: { revalidate }`:
//
//   Next.js's Data Cache (which `next: { revalidate }` opts into) has a hard
//   2 MB limit PER cached fetch entry. A full product catalog feed
//   (/meta/catalog.csv — a Google Merchant / Facebook product feed for the
//   whole store) is comfortably larger than 2 MB.
//
//   When a fetch response exceeds 2 MB, Next refuses to store it in the Data
//   Cache. In `next dev` this is a soft warning ("Failed to set fetch cache …
//   over 2MB") and the body is still returned — which is why this route works
//   on localhost. In a production build (`next start` / serverless) the same
//   condition surfaces as a hard 500 from the route, which is exactly the
//   "works locally, upstream 500 on live" symptom we saw.
//
//   The sitemaps don't trip this because they're small XML files well under
//   2 MB — that's why only catalog.csv failed in production.
//
//   The fix: don't route these large feeds through the Data Cache at all.
//   We disable the Data Cache (`cache: "no-store"`) and instead let the CDN
//   and browser cache the response via the `Cache-Control` header we set on
//   the way out. We get the same edge-caching behaviour without the 2 MB cap.

import { LARAVEL_BASE_URL } from "@/lib/config";

const BACKEND_ORIGIN = (() => {
  try {
    return new URL(LARAVEL_BASE_URL).origin;
  } catch {
    return LARAVEL_BASE_URL;
  }
})();

/**
 * Fetch a feed from the backend web root and stream the body straight
 * through to the client.
 *
 * @param {string} path        e.g. "/sitemap.xml" or "/meta/catalog.csv"
 * @param {string} contentType response Content-Type to set
 */
export async function fetchFeed(path, contentType) {
  const url = `${BACKEND_ORIGIN}${path}`;

  // The catalog CSV takes ~1-2s to generate on the backend. Set an explicit
  // 30s timeout so slow responses don't silently abort and surface as 502s.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30_000);

  let res;
  try {
    res = await fetch(url, {
      signal: controller.signal,
      // Do NOT use `next: { revalidate }` here — see the file header. The Data
      // Cache's 2 MB limit makes large feeds (catalog.csv) 500 in production.
      // CDN/browser caching is handled by the Cache-Control header below.
      cache: "no-store",
      headers: { Accept: contentType.split(";")[0] || "*/*" },
    });
  } catch (err) {
    clearTimeout(timer);
    const reason = err?.name === "AbortError" ? "timed out after 30s" : err?.message;
    console.error(`[backend-feeds] fetch failed — ${url} — ${reason}`);
    return new Response(`Feed unavailable: ${reason}`, {
      status: 502,
      headers: { "Cache-Control": "no-store" },
    });
  }
  clearTimeout(timer);

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.error(`[backend-feeds] upstream ${url} returned ${res.status}`, text.slice(0, 200));
    return new Response(`Upstream returned ${res.status}`, {
      status: 502,
      headers: { "Cache-Control": "no-store" },
    });
  }

  // Stream the upstream body straight through instead of buffering it all
  // into a string with res.text(). For a multi-MB CSV this keeps the route's
  // memory footprint flat and avoids holding the whole feed in memory.
  return new Response(res.body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      // The CDN/browser does the caching now (the Data Cache is off). One hour
      // fresh, then serve stale for a day while revalidating in the background.
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
