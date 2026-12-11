# F515 Re-signing keeps the app's own keychain groups

Did: `Profile.keychainGroups` takes `ownGroups` (the app's original keychain-access-groups, read from its main
executable); each is moved under the profile's team and kept when the profile's groups cover it (TEAM.* does), after
[TEAM.kept id, TEAM.bundle id]. IPASigner passes them only when signing the app's own executable, and logs
"Keychain: the app's own groups kept: ...". Tests: two checks in native/sign/tests/main.swift (run by native/test_sign.py).

Tried and dropped: passing them into the entitlements the group fix plan reads. GroupFix.plan treats more than two
groups as "isolate", which changed the fixture's group fix (B211 test failed); the plan keeps its old input.

Gate: `native/test_sign.py` passes with the Swift toolchain (SWIFT_TOOLCHAIN under ~/.local/share/swift).

**Not verified**: a real LiveContainer re-sign on the iPhone 15 Pro (guests keeping certificate/pairing); the
group fix dylib still strips keychain groups at run time for apps with keychain groups, so whether it overrides the
kept ones on a device is unchecked. The website's signer (core/websign.js keychainGroups) is unchanged.
