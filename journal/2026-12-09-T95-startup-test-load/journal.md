# T95 startup test robust under load

Race found in web/app/startup.test.js: wall-clock budgets. The boot wait was 60 polls x 250 ms (about 15 s plus evaluate
time) per mode, and the DevTools wait 75 x 200 ms, with three Chromiums started one after another. A loaded gate runs
slower than that, so the test failed there and passed alone. Ports and profile dirs were already unique (port 0, mkdtemp).

Fix: both waits are now deadlines (90 s for boot, 60 s for DevTools) that only guard a hang; the test timeout is 600 s.
The test returns as soon as the page has booted, so the normal run stays about 3.5 s.

Ran startup.test.js alone: pass.

**Not verified**: a run under heavy load (could not reproduce the load here; the cause is the removed fixed budget).
