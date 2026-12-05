# B558: V50 release "did not appear"

- Checked: `gh release view v1.4.3` is published (not draft, latest, 2026-12-05 07:54Z) with .ipa, .deb, Packages, Release, source.json. native/VERSION is 1.4.3.
- The repo has no GitHub workflow and no CHANGELOG.md (tools/publish.sh releases locally), so there is no failed run to read. The task text came from the default release brief, which assumes a workflow.
- reproduced: no. No code changed.

**Not verified**: whether the runner saw V50 as released; that is the runner side, outside this repo.

Next: if the runner still reports no release, check how it detects one (tag v1.4.3 exists on 42016e255).
