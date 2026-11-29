# B520 Worker routes for /reviews and /reports

GET /reviews on ifizbox.com answered the website's HTML (200 text/html), because run_worker_first in
worker/wrangler.toml and worker/wrangler.ifizbox.toml listed "/reviews/*" but not "/reviews". The new test also found
"/reports" and "/reports/*" missing from both, which breaks Report as Malicious. Checked live with curl on 2026-11-29
before the fix: GET /reviews and GET /reports/com.example.app were both 200 text/html.

Fix: all four entries added to both tomls.

Test: RunWorkerFirstTest in worker/test_entry.py reads the routes from the fetch handler in src/index.js and the
one-line is*Path arrow functions. It failed 6 ways before the toml change; all 3 tests in the file pass after.

Left alone: wrangler.preview.toml, since /apple/* only is there on purpose.

## Not verified

The live site after the change (ifizbox.com deploys only on release tags). Wrangler's own routing was not run
locally. The test reads source by pattern, so a route written in a new form (not ===, startsWith, a
leading-literal regex, or an is*Path arrow) would not be seen.
