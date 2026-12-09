# F510 Retry button on failed rows

- queuerun.js: a row's right-hand button (qr-stop) is Retry (data-mode="retry", aria-label "Retry <name>") on failed, skipped and cancelled rows (cancelled only once no pass runs), Stop as before while waiting/downloading/ready. Click retries, like the row's tap. Rows are redrawn when a pass ends.
- ios6.css: grey disc with a white circular arrow, as the Stop disc. ios26.css: ring with the arrow.
- Test: queuerun.test.js F510 (label, hidden on installed, click retries). `node --test web/app/screens` passes.
- Look: rendered the two buttons zoomed 3x in headless Chromium (agent-runner shot); the arrow reads clearly.

**Not verified**
- A shot of a real run page with failed rows through tools/smoke/open.mjs --mode sideload: the fake bridge has no run to fail, so only the button itself was rendered.
