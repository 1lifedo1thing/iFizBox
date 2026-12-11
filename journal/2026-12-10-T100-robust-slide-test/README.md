# T100: the slide-in test no longer races a fixed 100 ms wait

**Race found:** `changes-installed-first.test.js` waited a fixed `settle()` of 100 ms (wall clock) after render and after
resolving the days. Under load the screen's async chain and its animation-frame timers (setTimeout 0) took longer, so
the page text or the `slid` count was read too early. The second test also reused `listDays` from the first test.

**Fix:** the second test waits on the state it needs (`until`: upgrades drawn and `listDays` set; then the day's row drawn
and two slides recorded), with a 30 s deadline that only ends a real hang. A short settle after that still proves nothing
extra slides. `listDays` is reset to null before render.

Ran the file alone 4 times: pass.

**Not verified:** a run under heavy load (none; a 6-process parallel run was started but only the gate will show it).
