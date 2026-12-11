(async () => {
  const orig = window.ifizboxNative.call;
  window.ifizboxNative.call = async (m, p) => {
    if (m === "net.fetch" && /itunes\.apple\.com/.test(p.url)) {
      const ids = new URL(p.url).searchParams.get("bundleId").split(",");
      const body = JSON.stringify({ results: ids.map((bundleId) => ({ bundleId, trackName: "BeReal. Your friends for real.", averageUserRating: 4.5, userRatingCount: 100, version: "3.2.1" })) });
      return { status: 200, headers: {}, body: btoa(body) };
    }
    return orig(m, p);
  };
  const m = await import("./backend.js");
  await m.getBackend().addSource(location.origin + "/fx/br.json");
  const c = await import("./catalog.js");
  await c.catalog.ensure().catch(() => {});
  const i = await import("./core/installed.js"); const s = await i.apps();
  await s.put(i.appRecord({ id: "AlexisBarreyat.BeReal", name: "BeReal", version: "0.2", source: location.origin + "/fx/br.json", sourceName: "Smoke Source" })); i.notifyAppsChange();
  return "ok";
})()

