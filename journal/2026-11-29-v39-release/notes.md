# V39: release 1.0.9

## What I did
- Patch bump 1.0.8 -> 1.0.9 (native/VERSION), as earlier releases did. The task text names CHANGELOG.md and a release workflow; this repo has neither. The release is tools/publish.sh (docs/release.md).
- Merged the 10 waiting release notes into 6 bullets as the person asked (three Apple TV notes into one line, Reviews/website fixes grouped) and added a line for B514b (Install asks which build when a version has several IPAs), which had no note.
- From a scratch clone of main: dry run, then `tools/publish.sh 1.0.9 --notes FILE` with SWIFT_TOOLCHAIN/IOS_SDK from ~/.local/share. The clone was deleted afterwards.
- Tag v1.0.9, site deployed from the tag, verify-live "1.0.9 is up". gh release view: not a draft, 7 assets: https://github.com/RyanAHayden/iFizBox/releases/tag/v1.0.9
- gh run list has no runs (no CI workflow).

## Not verified
- No install or upgrade to 1.0.9 on a phone.
