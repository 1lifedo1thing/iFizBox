# V51: release 1.4.4

- No waiting release notes (release-notes/ held only its README), so a patch bump 1.4.3 -> 1.4.4 with the default note "Smaller fixes and improvements." Changes since 1.4.3: B559, B560, B561 (Changes list and update alert fixes).
- The project has no CHANGELOG.md; the version lives in `native/VERSION`, bumped by `tools/publish.sh`.
- `release.sh --check-auth` RyanAHayden; `deploy.sh --check-auth` wrangler logged in.
- Dry run `tools/publish.sh 1.4.4 --dry-run`: exit 0 (build 6979). Real run: exit 0 (build 6980).
- Shipped: v1.4.4, <https://github.com/RyanAHayden/iFizBox/releases/tag/v1.4.4>; `gh release view`: not draft, not prerelease, published 2026-12-06T14:09:32Z. ifizbox.com source and Packages list 1.4.4.

## Not verified
- No release workflow exists (no CI release; publish.sh builds locally), so `gh run list` has nothing to check; `--verify-live` stood in.
- No install of 1.4.4 on a phone.
