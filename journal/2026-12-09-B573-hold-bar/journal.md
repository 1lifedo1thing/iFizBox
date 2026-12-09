# B573 hold row bar

- Reproduced: new test in web/app/screens/apprun.test.js (asking + phase hold) failed on main code at the `is-waiting` assertion.
- Fix: apprun.js draw() `waiting` now includes state asking + phase hold. Test passes (24/24).

**Not verified**: tools/smoke/open.mjs shot in --mode sideload not run (needs a cellular hold row; the unit test covers the class that draws the stripes).
