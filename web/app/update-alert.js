// B560: a tapped update alert (native Notifications.swift opens #/changes, then fires ifizbox:update-alert). What the
// alert told of is newer than the last refresh, so Changes (and a Details page opened from it) must not draw before the
// sources it triggers have landed.
//
//   refreshing()                      -> true while sources are fetching, or an alert's refresh is about to start
//   onUpdateAlert({ refresh })        -> marks "refreshing" at once (before the router draws Changes), runs refresh(),
//                                        then clears the mark and fires ifizbox:refreshing so what waits goes on
//
// The mark is needed because refresh() starts after a lazy module load: Changes' load() ran in between, saw nothing
// refreshing, and drew the old catalog (listAfterFetch, screens/changes.js).
// SPDX-License-Identifier: GPL-3.0-or-later

export const refreshing = () => globalThis.ifizboxRefreshing > 0 || globalThis.ifizboxAlertRefresh > 0;

export async function onUpdateAlert({ refresh }) {
  globalThis.ifizboxAlertRefresh = (globalThis.ifizboxAlertRefresh ?? 0) + 1;
  try {
    await Promise.resolve().then(refresh);
  } catch { /* the page keeps what it has */ } finally {
    globalThis.ifizboxAlertRefresh = Math.max(0, (globalThis.ifizboxAlertRefresh ?? 1) - 1);
    globalThis.dispatchEvent?.(new Event("ifizbox:refreshing"));
  }
}
