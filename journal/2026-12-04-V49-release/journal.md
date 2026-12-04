# V49 release (blocked)

Did not release. docs/release.md: tools/publish.sh X.Y.Z runs on main only, pushes main, tags, deploys; needs SWIFT_TOOLCHAIN and IOS_SDK (unset here). No release-notes/*.md wait after v1.4.1 (50 commits since), so the notes would be the empty-case line. There is no CHANGELOG.md and no release workflow in CI (docs/release.md: none on tag push).

**Not verified**: the release itself, gh run list, gh release view: nothing was published.

Next: run tools/publish.sh from the main checkout in an interactive shell, with notes written for v1.4.1..main.
