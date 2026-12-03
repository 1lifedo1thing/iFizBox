// F491: link previews for a shared app link, https://<site>/app?id=<bundle id>&source=<source URL>.
// iMessage, Discord and Slack read the page's og:/twitter: tags without running its script, so for /app the Worker
// looks the app up in the source's JSON (an AltStore source) and writes the app's name, icon and its source's name
// into index.html's tags. Anything that goes wrong (no source=, a private host, a slow or big or odd answer, the app
// not in it) leaves the normal card. Plain string edits, not HTMLRewriter: node.mjs (self-hosted) has none.
import { blockedHost } from "./ssrf.js";
import { NAME } from "../../web/app/brand.js";

export const META_MAX_BYTES = 8 * 1024 * 1024, META_TIMEOUT_MS = 5000, META_TTL_MS = 5 * 60 * 1000, META_CACHE_MAX = 64;
const cache = new Map(); // source URL -> { at, json }

const httpUrl = (raw) => {
  try { const u = new URL(raw); return /^https?:$/.test(u.protocol) && !u.username && !u.password ? u : null; } catch { return null; }
};
const text = (v, max) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// The source's JSON, up to META_MAX_BYTES, within META_TIMEOUT_MS; null when it can't be read.
async function readSource(href, fetcher) {
  const hit = cache.get(href);
  if (hit && Date.now() - hit.at < (hit.json ? META_TTL_MS : 30000)) return hit.json; // a failed read is tried again after 30 s
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), META_TIMEOUT_MS);
  let json = null;
  try {
    const r = await fetcher(href, { headers: { Accept: "application/json", "User-Agent": `${NAME} link preview` }, redirect: "follow", signal: ctl.signal });
    if (r.ok && Number(r.headers.get("content-length") || 0) <= META_MAX_BYTES && r.body) {
      const reader = r.body.getReader(), parts = [];
      let n = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        n += value.byteLength;
        if (n > META_MAX_BYTES) { reader.cancel().catch(() => {}); parts.length = 0; n = -1; break; }
        parts.push(value);
      }
      if (n >= 0) {
        const all = new Uint8Array(n);
        let at = 0;
        for (const p of parts) { all.set(p, at); at += p.byteLength; }
        json = JSON.parse(new TextDecoder().decode(all));
      }
    }
  } catch { json = null; } finally { clearTimeout(timer); }
  if (cache.size >= META_CACHE_MAX) cache.delete(cache.keys().next().value);
  cache.set(href, { at: Date.now(), json });
  return json;
}

// { title, description, image } for the app in the source, or null.
export async function appMeta(u, { fetcher = globalThis.fetch } = {}) {
  const id = text(u.searchParams.get("id") ?? "", 200);
  const src = httpUrl(u.searchParams.get("source") ?? "");
  if (!id || !src || blockedHost(src.hostname)) return null;
  const json = await readSource(src.href, fetcher);
  const apps = Array.isArray(json?.apps) ? json.apps : [];
  const app = apps.find((a) => a && typeof a.bundleIdentifier === "string" && a.bundleIdentifier.toLowerCase() === id.toLowerCase());
  if (!app) return null;
  const name = text(app.name, 100) || id, sourceName = text(json.name, 100);
  const cut = (s) => (s.length > 140 ? s.slice(0, 140).replace(/\s+\S*$/, "") + "…" : s);
  const about = cut(text(app.subtitle, 400) || text(app.localizedDescription, 400));
  const icon = httpUrl(app.iconURL ?? "");
  const lead = sourceName ? `From ${sourceName} in ${NAME}.` : `In ${NAME}.`;
  return { title: sourceName && sourceName !== name ?`${name} · ${sourceName}` : name, description: about ? `${about} ${lead}` : lead, image: icon && !blockedHost(icon.hostname) ? icon.href : null };
}

const setContent = (html, attr, key, value) =>
  html.replace(new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`, "g"), (_, a, b) => a + esc(value) + b);

// index.html's tags rewritten for meta ({ title, description, image }) at pageUrl.
export function rewriteCard(html, meta, pageUrl) {
  let out = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`);
  out = setContent(out, "name", "description", meta.description);
  for (const p of ["og", "twitter"]) {
    const [attr, pre] = p === "og" ? ["property", "og:"] : ["name", "twitter:"];
    out = setContent(out, attr, `${pre}title`, meta.title);
    out = setContent(out, attr, `${pre}description`, meta.description);
  }
  out = setContent(out, "property", "og:url", pageUrl);
  // index.html has only twitter:card: add the others beside it (a no-op when they exist, setContent above set them)
  if (!/name="twitter:title"/.test(out)) {
    const more = [["twitter:title", meta.title], ["twitter:description", meta.description], ...(meta.image ? [["twitter:image", meta.image]] : [])]
      .map(([k, v]) => `\n  <meta name="${k}" content="${esc(v)}">`).join("");
    out = out.replace(/<meta\s+name="twitter:card"[^>]*>/, (m) => m + more);
  }
  if (meta.image) {
    out = setContent(out, "property", "og:image", meta.image);
    out = setContent(out, "name", "twitter:image", meta.image);
    out = setContent(out, "name", "twitter:card", "summary");
    // the generic card's size and alt text describe the other picture
    out = out.replace(/\s*<meta\s+property="og:image:(width|height|alt)"[^>]*>/g, "");
    out = out.replace(/\s*<meta\s+name="twitter:image:alt"[^>]*>/g, "");
  }
  return out;
}

// The page for /app requests: the site's response with the card rewritten, or the response itself.
export async function appCard(res, u, { fetcher } = {}) {
  try {
    if (u.pathname !== "/app" || !res.ok || !(res.headers.get("content-type") ?? "").includes("text/html")) return res;
    const meta = await appMeta(u, { fetcher });
    if (!meta) return res;
    const headers = new Headers(res.headers);
    headers.delete("content-length"); headers.delete("etag");
    return new Response(rewriteCard(await res.clone().text(), meta, u.href), { status: res.status, headers });
  } catch { return res; }
}
