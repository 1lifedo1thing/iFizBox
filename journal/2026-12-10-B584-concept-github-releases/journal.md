# B584 Concept shell: GitHub releases answer

Reproduced on main: built `--mode sideload` concept, probe `fetch("https://api.github.com/repos/a/b/releases")` in the phone returned the made-up AltStore object `{"name":"api.github.com",...}` (the app then says "GitHub's answer ... wasn't a list").
Fix: tools/concept/shell.js netAnswer answers `api.github.com/repos/<u>/<r>/releases` with `[]`. Same probe after: `[]`.
Tried: a probe for the banner text after the run (false both ways: the banner hides after 6 s), so the fetch probe is the before/after pair.
Pre-existing in sideload check.mjs: "Changes has enough rows to scroll" fails before and after (unrelated).

**Not verified**: the row showing its name instead of api.github.com (the answer is `[]`, no fixture release list); the banner itself was not seen on screen (it is shown for 6 s only).
