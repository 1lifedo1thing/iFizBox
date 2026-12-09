# V53: release 1.4.6

- Merged the 10 waiting release-notes files into 4 bullets (checked with `tools/publish_notes.py`).
- `tools/publish.sh 1.4.6 --notes FILE --dry-run` passed, then the real run published v1.4.6, merged the tag into main and deployed ifizbox.com.
- The run verified the release's assets, the latest-download redirect, and that `https://ifizbox.com/repo/` lists 1.4.6.
- The project has no CHANGELOG.md and no release workflow on tag push (the build needs the iOS SDK); `publish.sh` is the release path.

**Not verified**: none.
