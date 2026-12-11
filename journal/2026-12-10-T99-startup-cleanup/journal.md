# T99 startup test cleanup

Chromium is now spawned detached and its whole process group is SIGKILLed, so helper processes stop writing the profile; rm keeps retrying (40x250ms) and a leftover temp dir no longer fails the test. Test passes alone.

**Not verified**: under heavy load (cannot reproduce the race on demand).
