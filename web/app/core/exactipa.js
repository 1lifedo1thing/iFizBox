// B569: whether what's installed is this exact My IPAs file at its version, not just an app with its bundle ID (user
// 2026-12-08: another build or version of the same bundle ID reads Install).
//   ipaIsInstalled(entry, { id, records, signed, from })   `id`: the bundle ID it installs as (core/myipas.js
//                          installedIdOf). iFizBox's signed record says it (signing.installed, its `url` is what it
//                          was signed from), else Installed's record (its `library:` key), at the file's version.
//                          `from`: copySource(file), for the copy an install saved in My IPAs
//   noteCopySource(file, url) / copySource(file)           which download a saved copy is
import { compareVersions } from "./apt.js";
import { KEYS } from "./storagekeys.js";

const LIBRARY = "library:"; // MyIPAs.swift libraryURL (percent-encoded), screens/myipas.js libraryKey (as it is)
const sameVersion = (a, b) => !a || !b || compareVersions(a, b) === 0; // one side unknown: nothing says it's another

function names(url, file) {
  const f = url.slice(LIBRARY.length);
  if (f === file) return true;
  try { return decodeURIComponent(f) === file; } catch { return false; }
}

export function ipaIsInstalled(entry, { id = null, records = [], signed = [], from = null } = {}) {
  if (!entry || entry.error || !id) return false;
  const mine = (a) => (a.url.startsWith(LIBRARY) ? names(a.url, entry.file) : a.url === from) && sameVersion(a.version, entry.version);
  const direct = (signed ?? []).find((a) => a?.bundleId === id);
  if (direct?.url) return mine(direct);
  if ((signed ?? []).some((a) => a?.originalBundleId === id && a.url && mine(a))) return true;
  const rec = (records ?? []).find((r) => r?.id === id);
  if (!rec) return false;
  const key = String(rec.key ?? ""); // any other record can't say which file it was
  return key.startsWith(LIBRARY) && names(key, entry.file) && sameVersion(rec.version, entry.version);
}

function copies(storage) {
  try { return JSON.parse(storage?.getItem(KEYS.savedIpaFrom) ?? "{}") ?? {}; } catch { return {}; }
}
export function noteCopySource(file, url, { storage = globalThis.localStorage } = {}) {
  if (!file || !url) return;
  try { storage?.setItem(KEYS.savedIpaFrom, JSON.stringify({ ...copies(storage), [file]: url })); } catch { /* full or private */ }
}
export const copySource = (file, { storage = globalThis.localStorage } = {}) => copies(storage)[file] ?? null;

// F506: what the bar's Install reads for a file whose bundle ID is on the phone but that is not this exact IPA
// (ipaIsInstalled false): "upgrade" when the file's version is newer than the installed one, "replace" when it is the
// same version (another build, e.g. a modified copy), null otherwise (older, or a version unknown: plain Install).
export function replaceKind(entry, installedVersion) {
  if (!entry || entry.error || !entry.version || !installedVersion) return null;
  const c = compareVersions(entry.version, installedVersion);
  return c > 0 ? "upgrade" : c === 0 ? "replace" : null;
}
