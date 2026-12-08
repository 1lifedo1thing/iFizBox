# V52: release 1.4.5

- Patch bump 1.4.4 -> 1.4.5 with the one waiting note: "Installed or marked apps no longer get updates from a different app that shares their bundle ID." The note in `release-notes/B562.md` was over the 100-character limit, so it was shortened. Changes since 1.4.4: B562 only.
- The project has no CHANGELOG.md; the version lives in `native/VERSION`, bumped by `tools/publish.sh`, which also deletes the waiting notes and pushes main.
- Dry run `tools/publish.sh 1.4.5 --notes FILE --dry-run`: exit 0 (build 6990). Real run: exit 0 (build 6991).
- Shipped: v1.4.5, <https://github.com/RyanAHayden/iFizBox/releases/tag/v1.4.5>; `gh release view`: not draft, not prerelease, published 2026-12-08T01:38:07Z (UTC), 7 assets. ifizbox.com deployed from the tag; `/repo/source.json` and the Packages list show 1.4.5.

## Not verified
- No release workflow exists (no CI release; publish.sh builds locally), so `gh run list` is empty and `--verify-live` stood in.
- No install of 1.4.5 on a phone.
