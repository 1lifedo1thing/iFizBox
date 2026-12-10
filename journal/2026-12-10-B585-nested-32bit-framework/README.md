# B585: nested 32-bit-only framework no longer fails signing

Reproduced: new test in native/sign/tests/main.swift (fixtures kit32/kitfat32/main32 in native/test_sign.py) failed on the old code with 'dev.ifizbox.kit: only 64-bit Mach-O files can be signed'.
Fix: IPASigner.swift: a nested bundle (not the app) whose executable has Mach-O code but no 64-bit slice is skipped (listed in skipped, sealed as a resource by the app). The app's own executable still fails bad_macho. Loose files already behaved so (B162).
Tests went into tests/main.swift (where B162's test lives), not tests/sideload/main.swift.
After: python3 native/test_sign.py with the Swift toolchain passes.

**Not verified**: signing LiveExec32 nightly on the iPhone 15 Pro: needs a rebuilt Lite IPA installed on the phone and its AltStore source; not done in this slot.
