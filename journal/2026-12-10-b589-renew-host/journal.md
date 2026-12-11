# B589 ifizbox://renew dropped by the shell

- Reproduced: new test `ShellTakesWhatThePageHandles.test_renew_is_a_host` (native/test_open_rescue.py) failed on main: "renew" not in IncomingLink.hosts.
- Fix: added "renew" to `IncomingLink.hosts` in native/sign/Handoff.swift. Test passes. web/app/incoming.js already handles `ifizbox://renew` (line 195), checked by a second test.

**Not verified**: the Swift is not compiled here (needs iOS SDK); a cold/warm link on a LiveContainer guest was not run on a device.
