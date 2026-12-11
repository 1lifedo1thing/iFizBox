# B590 get-task-allow kept for every profile kind

- Reproduced on main's code: native/sign/tests/main.swift "profile rules" with a Development profile named
  "My Development Profile" expecting get-task-allow true: `FAIL profile rules (line 204)`.
- Fix: native/sign/Profile.swift `entitlements(for:)` keeps the profile's own get-task-allow for every kind; the website
  signer (web/app/core/websign.js appEntitlements) had the same forced false and now follows the same rule.
  web/app/core/freeroute.js freeEntitlements already did.
- Tests: Swift fixtures are Development profiles, so their expectations flipped to true; added an Ad Hoc profile
  staying false; websign.test.js covers true, false and absent. native/test_sign.py passes with the Swift toolchain.

**Not verified**: an install on a phone under a paid-team Development profile (no such profile here; R128 proved the refusal).
