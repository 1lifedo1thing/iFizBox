// F492: /.well-known/apple-app-site-association, what makes a tapped shared app link (https://<site>/app?id=…) or
// source link (/add?url=…) open in the app when it is installed (universal links). iOS asks the site (through
// Apple's CDN, with no way to ask us for a different answer) which app IDs ("<team ID>.<bundle ID>") claim which paths.
// The team ID is the signer's, so it isn't ours to know: AASA_APP_IDS (a Worker variable, comma-separated) lists them,
// e.g. "ABCDE12345.com.ryha.ifizbox". With none set the file claims nothing (an empty list), which is valid.
import { BUNDLE_ID } from "../../web/app/brand.js";

export const AASA_PATH = "/.well-known/apple-app-site-association";
export const isAasaPath = (p) => p === "/.well-known/apple-app-site-association"; // (worker/test_entry.py reads it)

export const AASA_PATHS = ["/app", "/add"];

export function aasaBody(env = {}) {
  const ids = String(env.AASA_APP_IDS ?? "").split(",").map((s) => s.trim()).filter((s) => /^[A-Z0-9]{10}\.[A-Za-z0-9.-]+$/.test(s) && s.endsWith(`.${BUNDLE_ID}`));
  const details = ids.length ? [{ appIDs: ids, components: AASA_PATHS.map((p) => ({ "/": p })) }] : [];
  return { applinks: { details } };
}

export function aasa(req, env) {
  if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed\n", { status: 405, headers: { Allow: "GET, HEAD" } });
  return new Response(req.method === "HEAD" ? null : JSON.stringify(aasaBody(env)), {
    headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=300" } });
}
