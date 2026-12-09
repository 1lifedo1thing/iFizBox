# B576: V53 release did not appear

- Could not reproduce. The repo has no `.github/workflows` and no `CHANGELOG.md`; releases come from `tools/publish.sh`, not a workflow, so there is no failed run log.
- GitHub shows release `iFizBox 1.4.6` (v1.4.6, Latest, not a draft, published 2026-12-09T16:54Z) with all assets: .ipa, both .debs, Packages, Packages.gz, Release, source.json. `native/VERSION` is 1.4.6 and the tag is on origin/main.
- No code changed. The brief was written from the generic release template (CHANGELOG, workflow) that this project does not use.

**Not verified**: none.
