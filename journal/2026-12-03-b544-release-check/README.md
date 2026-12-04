# B544: the release that "did not appear"

## What I did
- Checked the claim. This repo has no release workflow and no CHANGELOG.md (`.github/` does not exist); releases are published by `tools/publish.sh` (docs/release.md), so there was no workflow log to read.
- The release exists: `gh release view v1.4.0` shows "iFizBox 1.4.0", Latest, not a draft, published 2026-12-04T00:02Z, with all assets (ipa, deb, Debian-named deb, Packages, Packages.gz, Release, source.json). The tag is an ancestor of origin/main; native/VERSION is 1.4.0.
- The report was written before the release finished (V47's merge came first, publish.sh ran in the task). Nothing to fix or publish.

## Not verified
- No install or upgrade to 1.4.0 on a phone.

Next: none.
