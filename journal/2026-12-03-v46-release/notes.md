# V46: release 1.3.0

## What I did
- No CHANGELOG.md in this repo: it releases with `tools/publish.sh` (docs/release.md). No waiting release-notes files, so I wrote three bullets from the user-visible commits since v1.2.1 (F491 link previews, F492 universal links, F493 Install from a shared link).
- Minor bump (new features): 1.2.1 -> 1.3.0. Ran `tools/publish.sh 1.3.0 --notes FILE` from a scratch clone of main (origin set to GitHub) with SWIFT_TOOLCHAIN/IOS_SDK from ~/.local/share. verify-live: "1.3.0 is up": https://github.com/RyanAHayden/iFizBox/releases/tag/v1.3.0. Site deployed from the tag.

## Not verified
- No install or upgrade to 1.3.0 on a phone.
