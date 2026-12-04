# V47: release 1.4.0

## What I did
- No CHANGELOG.md in this repo: it releases with `tools/publish.sh` (docs/release.md). No waiting release-notes files, so I wrote two bullets from the user-visible commits since v1.3.0 (share sheet with own link first and real app icon; shared app link opens the app's page from an unadded source).
- Minor bump (new features): 1.3.0 -> 1.4.0. Ran `tools/publish.sh 1.4.0 --notes FILE` from a scratch clone of main. The first try stopped on a notes line over 100 characters; shortened it and ran again. verify-live: "1.4.0 is up": https://github.com/RyanAHayden/iFizBox/releases/tag/v1.4.0 (not a draft). Site deployed from the tag.

## Not verified
- No install or upgrade to 1.4.0 on a phone.
- Did not run `gh run list`: this repo has no release workflow (CI does not build releases); publish.sh's own verify-live and `gh release view` passed instead.
