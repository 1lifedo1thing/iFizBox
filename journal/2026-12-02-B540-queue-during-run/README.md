# B540 Queue doesn't update while an install runs

Cause: `appChromeState` (screens/queue.js) hid the Q'd badge (and Queue button) whenever a run was up (`appRunning`),
counting every queued job, so an app queued during the run showed only after the run page closed.
Fix: the run remembers its job ids (`appRunIds`); jobs queued beside it (`queuedBesideRun`) show the Q'd badge at once.
The Queue button still waits for the run's end (Confirm can't open over the run page). Test: queue-chrome.test.js.

**Not verified**: Chromium smoke with the fake bridge (not run); the Queue button during a run (left as before).
