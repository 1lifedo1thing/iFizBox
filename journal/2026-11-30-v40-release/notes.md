# V40: release 1.0.10

## What I did
- Patch bump 1.0.9 -> 1.0.10. Notes (two bullets, as asked): the Changes swipe-to-remove (from release-notes/B525.md) and one line that apps for Apple TV show a tvOS badge in their rows.
- From a scratch clone of main (origin set to GitHub): dry run, then `tools/publish.sh 1.0.10 --notes FILE` with SWIFT_TOOLCHAIN/IOS_SDK from ~/.local/share. The clone was deleted afterwards.
- Tag v1.0.10, site deployed from the tag, verify-live "1.0.10 is up": https://github.com/RyanAHayden/iFizBox/releases/tag/v1.0.10

## Not verified
- No install or upgrade to 1.0.10 on a phone.
