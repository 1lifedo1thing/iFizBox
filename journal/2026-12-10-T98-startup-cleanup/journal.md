# T98 startup test cleanup

After chrome.kill(), the test now waits for the exit event (10 s cap), then rm with maxRetries 20 / retryDelay 250 so ENOTEMPTY from late Chromium writes is retried.

Ran startup.test.js alone: passes.

**Not verified**: 5 runs in a row under a concurrent gate (the gate itself would be the load; not reproduced separately).
