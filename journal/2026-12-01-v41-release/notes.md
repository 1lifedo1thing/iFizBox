# V41: release 1.1.0

## What I did
- Minor bump 1.0.10 -> 1.1.0. Notes (two bullets): the Changes swipe now works like Installed (queued uninstall in the jailbreak app), and the tvOS badge no longer shows in Search or Changes. Merged and shortened release-notes/B528.md into them.
- From a scratch clone of main: `tools/publish.sh 1.1.0 --notes FILE` with SWIFT_TOOLCHAIN/IOS_SDK from ~/.local/share. First try refused a 112-character bullet; shortened it. The clone was deleted afterwards.
- Tag v1.1.0, site deployed, verify-live "1.1.0 is up": https://github.com/RyanAHayden/iFizBox/releases/tag/v1.1.0

## Not verified
- No install or upgrade to 1.1.0 on a phone.
