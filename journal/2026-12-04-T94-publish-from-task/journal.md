# T94: publish.sh runs from a task worktree

Did: publish.sh now fetches, makes its own detached worktree of origin/main and does everything there (version
commit, tag merge); the on-main and clean-checkout checks are gone. Pushes use `HEAD:main`; the Version commit is
rebased once on a non-fast-forward, the tag merge is redone on the new origin/main. SWIFT_TOOLCHAIN / IOS_SDK default
to the newest under ~/.local/share/swift and ~/.local/share/ios-sdk. docs/release.md updated.

Checked: `env -u SWIFT_TOOLCHAIN -u IOS_SDK tools/publish.sh 99.0.0 --dry-run` from this task worktree passes and
leaves no worktree behind.

**Not verified**: the non-dry path (real push, retry on a moved main, tag merge, deploy): it would publish a release.
