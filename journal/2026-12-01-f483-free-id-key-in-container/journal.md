# F483: the Free Apple ID key goes into the app's container

## What was done
- `worker/src/setup.js`: `POST /sign/setup` takes an optional JSON body `{key}` (43 base64url characters), held with the
  code. The first `GET /sign/setup/<code>` returns it once as `recordKey: {bundleId, path: "Documents/finish-key.txt", key}`,
  and the code is then rewritten without it (one use, same life as the code).
- `tools/setup/core` (`lib.rs`, `phone.rs`) and `tools/setup/cli` (`main.rs`): `RecordKey` is read from the lookup and the
  command writes the key file into the app's container on every iOS version after the install (`leave_key`). Phone Setup
  in Open Minis goes through the same step.
- `native/Sources/FinishKey.swift` and `native/Sources/SignBridge.swift`: bridge call `signing.finishKey`. It reads
  `Documents/finish-key.txt` (a file with anything but a valid key is removed), and `{forget: true}` deletes it. Refused in the jailbreak build.
- `web/app/screens/free-apple-id.js`: `takeHandedKey` runs at launch before the old alert. With the key it opens
  `web/free-id.json`, imports the certificate, forgets the key and shows "Setup Finished". When it can't (a wrong key,
  the Keychain), the launch goes on to the Finish Setup alert and the `ifizbox://free-id#<key>` link as before.
- `web/app/screens/computer-install.js`: `makeCode` sends the Free Apple ID key with `POST /sign/setup`.
- `docs/sideload.md`, `docs/signing.md`, `GLOSSARY.md`: the flow and the fallback.

## Tests added
- `web/app/screens/computer-install.test.js` ("F483 makeCode: ..."): the record's key rides with the code, the first
  lookup returns `recordKey`, a second lookup has none, and the code still works for a retry; a bad key gets 400.
- `web/app/screens/free-apple-id.test.js` ("F483: the key the setup command left opens the record at launch"): Setup
  Finished, no Finish Setup alert, `signing.finishKey` called with `forget` afterwards.
- Cargo tests in `tools/setup/core/src/tests.rs`: `record_key_is_checked_and_not_printed` (the key is checked and kept
  out of Debug output) and `leaves_the_key_and_says_when_it_could_not` (the key file is written to
  `Documents/finish-key.txt`, and a failure is said to the user).

## Not verified
- The iOS 27 path on the 15 Pro has not been run on a device: house_arrest container write on iOS 27, the app reading
  `Documents/finish-key.txt`, and the "Setup Finished" alert.
- Swift is not compiled except by the gate.
- The Worker's KV rewrite that drops the key is not atomic: two simultaneous lookups of the same code could both get it.
- Why not run: iFizBox is not installed on the 15 Pro now (afcclient --container com.ryha.ifizbox answered ApplicationLookupFailed), and a full run needs a Free Apple ID sign-in plus a sealed IPA built and installed.

Next: install a build with this change on the 15 Pro, make a code with the Free Apple ID route, run the setup command, and check the app opens with Setup Finished.
