# V48: release 1.4.1

## What I did
- No CHANGELOG.md and no waiting release-notes files; the repo releases with `tools/publish.sh` (docs/release.md), as V47 did. Wrote two bullets from the user-visible commits since v1.4.0 (shared app link opens the app page in iPhone Safari; big sources no longer fail).
- Patch bump (fixes only): 1.4.0 -> 1.4.1. Ran `tools/publish.sh 1.4.1 --notes FILE` from a scratch clone of main (origin set to GitHub).

## Not verified
- No install or upgrade to 1.4.1 on a phone.
- No `gh run list`: the repo has no release workflow; publish.sh's verify-live and release checks stand in.
