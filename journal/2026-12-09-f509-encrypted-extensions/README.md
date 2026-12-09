# F509: install apps whose extensions are App Store encrypted

Done: `IPASigner.sign` checks the app's own executable (head of the file only, `IPASigner.cryptid`). When it is
decrypted, each `.appex` whose executable has cryptid != 0 is cut like a user-removed extension, logged as
"Left out PlugIns/X.appex: encrypted by the App Store (the app itself is decrypted)", and returned as
`SignedApp.encryptedExtensions` ("path|extension point"). The three bridge replies carry it; `apprun.js` keeps it on the
row (`leftOut`), logs "Installing without N extensions: widgets and rich notifications" and shows
"Installed without N extensions: ..." (`core/leftout.js`). Main binary encrypted: the old `encrypted` error.
Only extensions are left out; an encrypted framework still fails as before.

Tests: `native/sign/tests/main.swift` (half-decrypted.ipa fixture, native/test_sign.py, run with SWIFT_TOOLCHAIN),
`web/app/core/leftout.test.js`.

**Not verified**
- Installing BeReal_0.31.0 from Cypwn's source on the iPhone 15 Pro: not run; needs a Lite IPA build and a
  signed-in free Apple ID on the phone, which this unattended slot did not set up. The fixture test covers the signer.
