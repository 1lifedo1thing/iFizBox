# B556 saveIdentity must not write when the read failed

Reproduced first: new test in web/app/core/idb.test.js (read and its retry ended, write works) failed on main code with "Missing expected rejection": the save went through with only the patch.

Fix: saveIdentity in web/app/signing/identity.js reads the stored identity directly (not through loadIdentity, which turns a failure into null), so a failed read rejects with IDENTITY_STORE_FAILED and nothing is written. Test now passes (15/15).

**Not verified**: none (tools/check.sh runs in `done`).
