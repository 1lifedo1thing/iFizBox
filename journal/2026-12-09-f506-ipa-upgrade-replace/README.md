# F506: My IPAs Upgrade / Replace with a gear sheet

Sideload build, an IPA's page (Details) when its bundle ID is already on the phone but it is not this exact IPA (B569):
- file newer than the installed version: blue **Upgrade**; same version, another build: blue **Replace** (`core/exactipa.js replaceKind`).
- the gear icon button (F504's `modify-icon-button`) left of it opens a sheet: **Custom Install** (opens Sign Options) and **Install a Copy** (queues the job with Keep Bundle ID off, no Replace App? alert).
- not installed: plain Install, no gear; an older file or an unknown version: plain Install too (not asked for).
- Exact install: Open as before.

Checked: node --test (core/exactipa-kind.test.js, screens/myipas-gear.test.js); Chromium `tools/smoke/open.mjs --mode sideload` with fake-bridge answers showed gear + blue Upgrade.

Not verified: Replace shot and the sheet's taps in Chromium (logic covered by node tests); a real install on the 15 Pro (needs signing on the device; the run path is unchanged).
