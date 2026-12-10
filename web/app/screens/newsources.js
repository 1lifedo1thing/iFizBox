// F513: the sources added since the user last opened them. A small set of source keys kept in localStorage
// (ifizbox.newSources); Sources shows a blue "New" pill on each row until its page is opened.
import { KEYS } from "../core/storagekeys.js";
export const NEW_KEY = KEYS.newSources;

export function loadNew(storage = globalThis.localStorage) {
  try {
    const v = JSON.parse(storage?.getItem(NEW_KEY) ?? "[]");
    return new Set(Array.isArray(v) ? v.filter((k) => typeof k === "string") : []);
  } catch { return new Set(); }
}

export function saveNew(set, storage = globalThis.localStorage) {
  try { storage?.setItem(NEW_KEY, JSON.stringify([...set])); } catch { /* not kept: the badge is gone next launch */ }
}

// The keys in `after` that `before` did not have, in `after`'s order.
export const addedKeys = (before, after) => {
  const had = new Set(before);
  return [...after].filter((k) => !had.has(k));
};

// Marks `keys` New (kept), and drops marks for sources that no longer exist when `existing` is given.
export function markNew(keys, { existing = null, storage = globalThis.localStorage } = {}) {
  const set = loadNew(storage);
  for (const k of keys) set.add(k);
  if (existing) for (const k of [...set]) if (!existing.includes(k)) set.delete(k);
  saveNew(set, storage);
  return set;
}

// Opening a source clears its mark. -> true when there was one.
export function clearNew(key, storage = globalThis.localStorage) {
  const set = loadNew(storage);
  if (!set.delete(key)) return false;
  saveNew(set, storage);
  return true;
}
