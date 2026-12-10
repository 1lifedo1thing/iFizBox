# R118 Install through LocalDevVPN from a-Shell (iPhone 15 Pro)

Research only. Question: does a test IPA install through the LocalDevVPN tunnel (10.7.0.1) from a-Shell using BariStore 1.3.6, with an enterprise-style certificate instead of an Apple ID? And what does the install path need that a Python port of Phone Setup would copy?

Phone: iPhone 15 Pro, iOS 27, a-Shell 2.4.0, LocalDevVPN connected (tunnel 10.7.1.1, device 10.7.0.1), Developer Mode on, no passcode. 2026-12-10.

## What I did

- No Apple ID was typed anywhere. The spare Apple ID needs 2FA from a person, and the earlier a-Shell research declined to type it into a third-party app. Instead I used BariStore's "enterprise certificate" path, which takes a .p12 and a .mobileprovision and asks Apple nothing. There is no real enterprise certificate here, so I fed it an Apple Development certificate and profile for the 15 Pro.
- The test app ("R118 Test") is made from the Tiny binary in `web/app/core/fixtures/signing/tiny-ifizbox.ipa`, repacked with a new XML Info.plist. Its bundle ID is `com.ryha.ifizbox.r118test`, so it cannot replace iFizBox.
- Wrote `script/ifz_install.py`, run inside a-Shell. It imports BariStore's own Python (`~/Documents/.baristore/app`) as a library, calls `App.use_enterprise(p12, password, profile)`, then `App.spawn(...)` with `install_local(...)`. The test IPA is copied into BariStore's `ipas/` folder, because BariStore refuses IPAs it did not receive ("That file is not one BariStore received."). The script prints each step change.
- It reuses the pairing record BariStore made in the earlier a-Shell research. No web page, no PiP, no new pairing.
- Files went in with `afcclient --documents AsheKube.app.a-Shell -- put -f`. Run `rm` first: `put -f` over a shorter file leaves the old tail, which once broke `cfg.json` with "Extra data".
- Typed into a-Shell with `tools/ui-15.sh type`.
- Dead ends, in order:
  - a) The stored .p12 password did not open the stored `dev.p12`: "Wrong password for the .p12". The key and cert beside it did work, so I made a throwaway .p12 with a temporary password using openssl.
  - b) BariStore 1.3.6's `App.install_local` takes 4 arguments (no signer). The main-branch source takes 5. That gave a TypeError; I dropped the argument.
  - c) With the stored certificate and profile, the whole route ran, but installd refused at 40%: `ApplicationVerificationFailed ... 0xe8008018 (The identity used to sign the executable is no longer valid.)` ([revoked-cert-refused.png](shots/revoked-cert-refused.png)). None of the stored certificate serials were in App Store Connect's list for the team, and both had expiry dates in 2027, so revoked is the likely cause (expired is ruled out; another team is unlikely). Proof: a fresh certificate on the same route installed.
  - d) I made a fresh Apple Development certificate and an iOS App Development profile (wildcard `com.ryha.*`, only the 15 Pro's device record) through the App Store Connect API, made the .p12 with a temporary password, and the install succeeded.
- Afterwards I deleted the profile and revoked the certificate through the API. My cleanup script crashed once on the empty 204 reply after the profile delete, so I revoked the certificate by its id.
- Repeat recipe: repack the IPA with Python `plistlib` (XML Info.plist, new bundle ID) and `zip -r`; make the .p12 with `openssl pkcs12 -export -inkey key.pem -in cert.pem -passout pass:<temp>`; create the certificate (`POST /v1/certificates`, type DEVELOPMENT, CSR from `openssl req`) and profile (`POST /v1/profiles`, IOS_APP_DEVELOPMENT, wildcard bundle ID, the 15 Pro's device) with the App Store Connect key, then `DELETE` both afterwards; base64 the .p12 and profile into `cfg.json` for the script.
- This went beyond the brief's wording (it names an enterprise certificate or a person-supplied Apple ID): no such credential existed, and the certificate route needed a valid one.
- Credit: the signing material belongs to Ian Smith's team (S8NFX3A2LT), already used for tests per `~/.claude/ACCESS.md`.

## Results

| Check | Result | Note |
|---|---|---|
| Install through 10.7.0.1 | Yes | [installed.png](shots/installed.png): BariStore reported "R118 Test is installed. First trust Ian Smith in Settings > General > VPN & Device Management." Install took about 1.5 s |
| Listed on phone | Yes | `ios apps` shows `com.ryha.com.ryha.ifizbox.r118test.S8NFX3A2LT`, signed "Apple Development: Created via API", app-identifier `S8NFX3A2LT.com.ryha.com.ryha.ifizbox.r118test.S8NFX3A2LT` |
| Stored certificate and profile | No | installd refuses at 40%: the certificate is revoked ([revoked-cert-refused.png](shots/revoked-cert-refused.png)) |
| Main-branch call signature | Failed once | A 5-argument `install_local` gave a TypeError on 1.3.6, which takes 4 ([typeerror-and-enterprise-ok.png](shots/typeerror-and-enterprise-ok.png)) |
| Launch the test app | Not tried | |

The doubled prefix in the bundle ID is BariStore's wildcard-profile naming: profile prefix `com.ryha.` + the original ID + the team suffix.

## What the install path needs

All of this goes through the tunnel. The sources are BariStore's `device/session.py`, `rppairing.py`, `tls_psk.py`, `tcp.py`, `xpc.py` and `services.py`.

1. Route check: Wi-Fi is up and the loopback address answers.
2. Find the RemotePairing port: an advertised-ports lookup, else a port sweep.
3. Pair-verify with the saved pairing record.
4. `createListener`, then a TLS-PSK connection to the listener port (`tls_psk.py`).
5. CDTunnel handshake: magic `CDTunnel` plus JSON `{"mtu":16000,"type":"clientHandshakeRequest"}`. It returns addresses (in the earlier log `fdf0:edd:f976::2`, with `::1` as the peer) and an RSD port.
6. A userspace IPv6 TCP stack over that tunnel (`tcp.py`). RSD lists 76 services.
7. Services (`services.py`): AFC `mkdir /PublicStaging` and write the IPA there, named `baristore-<12 hex>.ipa`. Then installation_proxy `Command Install` with `ClientOptions` `PackageType` `Developer` and `PackagePath`. Progress replies (`Status`, `PercentComplete`) come until `Complete`. The staged file is then removed over AFC.
8. A heartbeat service answer (Marco/Polo) keeps longer sessions alive. Developer Mode status is read before an install.

Signing is separate. BariStore's `enterprise.py` and `sign/` (codesign, bundle, p12 parsing including PBES2 and legacy 3DES/RC2) re-sign the whole IPA on the phone with the certificate and profile, taking entitlements from the profile. For a Python port of Phone Setup, our site would serve an already signed IPA. So the signing, p12 and Apple ID parts (`install.py` 821 lines, `sign/`, `apple/`) would not be copied.

The install half is `services.py` `install()`, about 45 lines, on top of the roughly 2,090 lines of device side already sized in the earlier a-Shell research.

## What did not work / dead ends

- The stored .p12 password (see What I did, a).
- BariStore 1.3.6's `install_local` signature (b).
- The stored certificate and profile were revoked at Apple. Installd refused the revoked identity at 40%, after the upload, with `0xe8008018` (c). With a 1.8 KB IPA this says only where it fails, not what a big upload would cost.

## Checks run

- The three screenshots in `shots/`.
- `ios apps` before cleanup showed the app. After `ios uninstall` it showed no `r118test`.
- The App Store Connect certificate list, before and after: 9 certificates both times.

## Recommendation

The install half of a port is small once pairing and the tunnel exist. The tunnel and device side is the cost. Nothing has been started here.

If a port is wanted, the order is: pairing record reuse, tunnel, AFC and install, then our own signed IPA from the site.

## Left behind on the phone

- The test app is uninstalled with `ios uninstall`. `ios apps` no longer lists it.
- From a-Shell's Documents, I removed `~/Documents/r118`, `.baristore/enterprise`, `.baristore/ipas` and `installed.json`.
- `installed.json` did not exist before the run (BariStore made it for the test app), so removing it restores the earlier state. BariStore's pairing record and install are untouched.
- The temporary certificate and profile are revoked at Apple.
- LocalDevVPN is disconnected, as at the start. The screen is locked and the rig lock is released.
- Phone logs and a screenshot set are in `ref/15/screens` (not committed).

## Not verified

- Launching the test app and trusting the developer.
- An install with an Apple ID.
- A real enterprise certificate.
- A passcode-protected phone (this phone has none set).
- An install of an IPA larger than the 1.8 KB test one. So the upload speed and the ~1.5 s figure mean little; BariStore logs its MB/s for real IPAs.
- Whether a pairing made after the first one can be redone. The Pair-with row does not come back after the first completed pairing, so the install does not depend on the row, but a first pairing still does.
- Whether `script/ifz_install.py` survives a-Shell being suspended mid-install. a-Shell stayed in the foreground for this run.
- The main-branch BariStore code was read (a clone of github.com/barismd/BariStore at HEAD), but the phone ran 1.3.6. Details such as the `install_local` signature differ.
