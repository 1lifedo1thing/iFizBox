// B332: web/app as the jailbreak app in headless Chromium with a fake shell (a tiny made-up apt source, three
// remembered apps), driven with CDP touch events: Installed's full-row swipe (Remove from List, Delete) and a
// package row's swipe to queue, per era and tone. Shots go to <outdir>.
//
//   node probe.mjs <web/app dir> <outdir> [ios6|ios7|ios13|ios26] [light|dark] [installed|queue|all]
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { readFile, writeFile, mkdtemp, mkdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, normalize, extname, resolve } from "node:path";

const MODE = process.env.MODE || "sideload"; // sideload | jailbreak
const [dir, outdir, era = "ios7", tone = "light", what = "all"] = process.argv.slice(2);
const ROOT = resolve(dir);
await mkdir(outdir, { recursive: true });
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png",
  ".svg": "image/svg+xml", ".wasm": "application/wasm", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2" };
const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname === "/alt.json") { const d = new Date(Date.now() - 3600e3).toISOString();
    const app = (n, id, v = "1.0") => ({ name: n, bundleIdentifier: id, developerName: "T", subtitle: "t", localizedDescription: n, iconURL: "", versions: [{ version: v, date: d, downloadURL: "https://x.invalid/" + id + ".ipa", size: 1000 }] });
    return res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify({ name: "Test Alt", identifier: "test.alt", apps: [app("Countdown", "com.neo.countdown"), app("PPSSPP", "com.t.pp"), app("StikDebug", "com.t.sd", "1.1"), app("UTM", "com.t.utm")] })); }
  const path = normalize(join(ROOT, url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname)));
  if (!path.startsWith(ROOT)) return res.writeHead(403).end();
  try { const body = await readFile(path); res.writeHead(200, { "Content-Type": TYPES[extname(path)] ?? "application/octet-stream" }).end(body); }
  catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}/`;
const prof = await mkdtemp(join(tmpdir(), "b332-"));
const port = 9900 + Math.floor(Math.random() * 90);
const chrome = spawn("chromium", ["--headless", "--hide-scrollbars", "--no-first-run", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const cleanup = async () => { try { chrome.kill(); } catch {} server.close(); await rm(prof, { recursive: true, force: true }).catch(() => {}); };
let ws;
for (let i = 0; i < 75 && !ws; i++) {
  try {
    const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const p = l.find((t) => t.type === "page" && t.url === "about:blank");
    if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }); }
  } catch { ws = null; }
  if (!ws) await sleep(200);
}
if (!ws) { console.error("no chromium"); await cleanup(); process.exit(2); }
let id = 0; const pend = new Map(); const handlers = [];
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } else if (m.method) for (const h of handlers) h(m); });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  return r.result?.result?.value ?? r.result?.exceptionDetails?.exception?.description ?? r.result?.exceptionDetails?.text; };

// ---- the fake shell
const BRIDGE = `(() => {
  const waiting = new Map(); let next = 1;
  globalThis.__natReply = (id, ok, value) => { const w = waiting.get(id); if (!w) return; waiting.delete(id);
    if (ok) w.res(value === undefined ? null : value); else { const m = /^([a-z_]+): ([\\s\\S]*)$/.exec(value); const e = new Error(m ? m[2] : value); if (m) e.code = m[1]; w.rej(e); } };
  const call = (method, params) => new Promise((res, rej) => { const id = next++; waiting.set(id, { res, rej });
    globalThis.__nat(JSON.stringify({ id, method, params: params || {} })); });
  globalThis.ifizboxApp = true;
  globalThis.ifizboxNative = { call, mode: ${JSON.stringify(MODE)},
    helper: (words) => call("helper.run", { words: [...words].map(String) }), dpkgStatus: () => call("apt.dpkgStatus") };
  try {
    localStorage.setItem("ifizbox.firstVisit", "later");
    localStorage.setItem("ifizbox.swipeHint", "1");
    localStorage.setItem("ifizbox.style", ${JSON.stringify(era)});
    localStorage.setItem("ifizbox.appearance", ${JSON.stringify(tone)});
  } catch {}
})();`;
const pkg = (p, name, ver, section = "Tweaks") => `Package: ${p}\nName: ${name}\nVersion: ${ver}\nArchitecture: iphoneos-arm64\nSection: ${section}\nDescription: ${name} for testing\nFilename: debs/${p}.deb\nSize: 1000\n`;
const PACKAGES = [pkg("com.test.alpha", "Aapp", "1.0"), pkg("com.test.bravo", "Bravo", "2.0"), pkg("com.test.charlie", "Charlie", "1.1"),
  pkg("com.test.delta", "Delta", "3.0"), pkg("com.test.echo", "Echo", "1.0")].join("\n");
const STATUS = `Package: com.test.charlie\nStatus: install ok installed\nName: Charlie\nVersion: 1.0\nArchitecture: iphoneos-arm64\nSection: Tweaks\n\n`
  + `Package: com.test.echo\nStatus: install ok installed\nName: Echo\nVersion: 1.0\nArchitecture: iphoneos-arm64\nSection: Tweaks\n\n`
  + `Package: com.test.alpha\nStatus: install ok installed\nName: Alpha\nVersion: 1.0\nArchitecture: iphoneos-arm64\nSection: Tweaks\n\n`
  + `Package: com.test.bravo\nStatus: install ok installed\nName: Bravo\nVersion: 2.0\nArchitecture: iphoneos-arm64\nSection: Tweaks\n\n`
  ; // Delta is not installed
const native = {
  "net.fetch": async ({ url }) => { const r = await fetch(/ifizbox\.com\/repo\/source\.json/.test(url) ? base + "alt.json" : url.replace(/[?&]_=.*$/, "")); return { status: r.status, headers: {}, body: Buffer.from(await r.arrayBuffer()).toString("base64") }; },
  "apt.sources": () => [{ path: "/var/jb/etc/apt/sources.list.d/test.list", text: "deb https://repo.test.invalid/ ./\n" }],
  "apt.list": ({ name }) => (/Packages$/.test(name) ? PACKAGES : /Release$/.test(name) ? "Origin: Test Repo\nLabel: Test Repo\nSuite: stable\n" : null),
  "apt.dpkgStatus": () => STATUS,
  "apt.installDates": () => ({}),
  "apt.autoInstalled": () => [],
  "malware.scan": () => ({ packages: [], files: [] }),
  "helper.run": ({ words }) => (words[0] === "app-versions"
    ? { code: 0, stdout: "com.test.delete\t2.0\t1\t\ncom.test.keep\t1.0\t1\t\n", stderr: "" }
    : words[0] === "uninstall-app" ? { code: 0, stdout: "", stderr: "" } : { code: 1, stdout: "", stderr: "no\n" }),
  "app.info": () => ({ version: "99.0", build: "", ios: "15.8.8", mode: MODE, machine: "iPhone9,1", cf: 1856.105, markers: [] }),
};
handlers.push(async (m) => {
  if (m.method === "Runtime.exceptionThrown") console.log("page exception:", m.params.exceptionDetails?.exception?.description?.split("\n").slice(0,4).join(" | "));
  if (m.method !== "Runtime.bindingCalled" || m.params.name !== "__nat") return;
  const { id: cid, method, params } = JSON.parse(m.params.payload);
  let ok = true, value = null;
  try { const h = native[method]; if (h) value = await h(params); else if (/^net\./.test(method)) throw "network: offline"; }
  catch (e) { ok = false; value = typeof e === "string" ? e : String(e); }
  await send("Runtime.evaluate", { expression: `__natReply(${cid}, ${ok}, ${JSON.stringify(value ?? null)})` });
});

await send("Page.enable"); await send("Runtime.enable");
await send("Runtime.addBinding", { name: "__nat" });
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await send("Emulation.setUserAgentOverride", { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1", platform: "iPhone" });
await send("Page.addScriptToEvaluateOnNewDocument", { source: BRIDGE });
await send("Page.navigate", { url: base + "#/home" });

const until = async (expr, ms = 8000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await ev(expr)) return true; await sleep(100); } return false; };
const shot = async (n) => { const r = await send("Page.captureScreenshot", { format: "png" }); await writeFile(join(outdir, `${era}-${tone}-${n}.png`), Buffer.from(r.result.data, "base64")); };
const touch = (type, x, y) => send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" || type === "touchCancel" ? [] : [{ x, y, id: 1, radiusX: 4, radiusY: 4, force: 1 }] });
const rectOf = (css, text = "") => ev(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(css)})].filter((x) => x.offsetParent
  && x.textContent.includes(${JSON.stringify(text)}) && !x.closest('.page:not(.is-top)')).at(0); if (!e) return null; e.scrollIntoView({ block: "center" });
  const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; })()`);
// A finger from the row's right part leftwards by `dist` px; `shotAt` shoots mid-drag; `lift` false keeps it down.
async function swipe(css, text, dist, { name = null, lift = true } = {}) {
  const r = await rectOf(css, text);
  if (!r) { console.log("no row", css, text); return false; }
  const y = r[1] + r[3] / 2, x0 = r[0] + r[2] - 40;
  await touch("touchStart", x0, y);
  for (let d = 6; d <= dist; d += 12) { await sleep(16); await touch("touchMove", x0 - d, y); }
  await sleep(120);
  if (name) await shot(name);
  if (lift) { await touch("touchEnd", x0 - dist, y); }
  return true;
}
const log = (...a) => console.log(`[${era} ${tone}]`, ...a);


try {
  const SB = MODE === "sideload";
  log("mode", MODE);
  log("home", await until("document.querySelector('#tabbar .tab') && document.querySelector('.page.is-top')", 15000));
  log("style", await ev("document.documentElement.dataset.style + ' ' + document.documentElement.dataset.theme"));
  if (SB) {
    log("addSource", await ev(`(async () => { const be = await import(${JSON.stringify(base + "backend.js")}); try { await be.getBackend().addSource(${JSON.stringify(base + "alt.json")}); return "ok"; } catch (e) { return "err " + e.message; } })()`));
    await ev(`(async () => { const m = await import(${JSON.stringify(base + "core/installed.js")}); const s = await m.apps();
      for (const [id, n, v] of [["com.neo.countdown","Countdown","1.0"],["com.t.pp","PPSSPP","1.0"],["com.t.sd","StikDebug","1.0"]]) await m.recordInstall(s, { id, name: n, version: v, key: "alt:https://ifizbox.com/repo/source.json" }); })()`);
  }
  log("dated", await ev(`(async () => { const ch = await import(${JSON.stringify(base + "core/changes.js")}); const be = await import(${JSON.stringify(base + "backend.js")});
    await (await import(${JSON.stringify(base + "catalog.js")})).catalog.ensure();
    const triples = await be.getParser().catalog("versions", []); const store = await ch.openSeenStore();
    return "dated " + await ch.recordRefresh(store, triples.map((t, i) => [t[0], t[1], t[2], Date.now() - 3600e3 - i * 1000]), Date.now()) + " of " + triples.length; })()`));
  await ev("location.hash = '#/home'"); await sleep(500);
  await ev("location.hash = '#/changes'");
  await until("document.querySelectorAll('.page.is-top .pkg-row').length >= 1", 12000); await sleep(900);
  const rows = () => ev(`JSON.stringify([...document.querySelectorAll('.page.is-top .pkg-row')].filter((r) => !r.hidden).map((r) => r.textContent.slice(0, 14).trim()))`);
  const scope = async (name) => { log("scope", name, await ev(`(() => { const b = [...document.querySelectorAll('.page.is-top .segmented *, .page.is-top [role=tab], .page.is-top .seg *')].find((e) => e.textContent.trim() === ${JSON.stringify(name)} && e.children.length === 0); if (!b) return "none"; b.click(); return "ok"; })()`)); await sleep(700); };
  const undo = () => ev("document.querySelector('.undo-bar.shown')?.innerText ?? 'no undo bar'");
  const btn = () => ev(`(() => { const b = document.querySelector('.page.is-top .pkg-row.armed .del-confirm') || document.querySelector('.page.is-top .row-swipe-remove'); if (!b) return "none"; const r = b.getBoundingClientRect(); const v = r.width > 0 && getComputedStyle(b).display !== "none"; return b.textContent + " " + (v ? JSON.stringify([r.x, r.y, r.width, r.height].map(Math.round)) : "hidden"); })()`);
  const backs = () => ev(`(() => { const r = [...document.querySelectorAll('.page.is-top .pkg-row.swiping')].map((r) => r._swipeBack?.dataset.kind + "/full=" + r._swipeBack?.dataset.full + "/reveal=" + r._swipeBack?.dataset.reveal); return JSON.stringify(r); })()`);
  async function act(tag, text, { tap = false } = {}) {
    const dist = tap ? 80 : 260;
    await swipe(".page.is-top .pkg-row", text, dist, { name: `${tag}-mid`, lift: true });
    await sleep(600);
    log(tag, "button", await btn(), "| back", await backs());
    await shot(`${tag}-after-swipe`);
    if (tap) {
      const at = await ev(`(() => { const b = document.querySelector('.page.is-top .pkg-row.armed .del-confirm'); if (!b) return null; const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
      if (at) { await send("Input.dispatchMouseEvent", { type: "mousePressed", x: at[0], y: at[1], button: "left", buttons: 1, clickCount: 1 }); await sleep(60);
        await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: at[0], y: at[1], button: "left", buttons: 0, clickCount: 1 }); }
    }
    await sleep(1200);
    log(tag, "undo:", await undo(), "| rows", await rows());
    await shot(`${tag}-done`);
  }
  const recs = () => ev(`(async () => { const m = await import(${JSON.stringify(base + "core/installed.js")}); const s = await m.apps(); return JSON.stringify((await s.all()).map((r) => r.id)); })()`);
  const sbTap = SB && era === "ios6";
  const armed = () => ev(`document.querySelectorAll('.page.is-top .pkg-row.armed, .page.is-top .pkg-row > .del-confirm').length`);
  const queuedRows = () => ev(`JSON.stringify([...document.querySelectorAll('.page.is-top .pkg-row[data-queued]')].map((r) => r.textContent.slice(0, 40).trim()))`);
  await scope("Installed"); log("Installed rows", await rows());
  if (SB) {
    if (era === "ios6") {
      await swipe(".page.is-top .pkg-row", "Countdown", 80, { name: "x", lift: true }); await sleep(700);
      log("armed after swipe", await armed(), await btn()); await shot("s1-armed");
      await scope("All"); log("armed after All", await armed(), "rows", await rows()); await shot("s2-after-all");
      await scope("Installed"); log("armed after back", await armed());
    } else log("sideload ios7: no armed button", await armed());
  } else {
    await swipe(".page.is-top .pkg-row", "Echo", 260, { name: "x", lift: true }); await sleep(1200);
    log("rows after swipe", await rows(), "queued", await queuedRows(), "undo", await undo()); await shot("j1-queued");
    await ev("document.querySelector('.undo-bar.shown button, .undo-bar.shown [role=button], .undo-bar.shown .undo')?.click()"); await sleep(900);
    log("rows after undo", await rows(), "queued", await queuedRows()); await shot("j2-undone");
  }
} finally {
  await cleanup();
}
