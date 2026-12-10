# R115 Phone Setup in a-Shell

Research only. Question: on the iPhone 15 Pro, does a-Shell (App Store id 1473805438) with LocalDevVPN show a
Pairing Advertisement row in Developer Mode, keep running under Picture in Picture (PiP), and install a test app?
Then: what would a Python port of the Phone Setup path (`tools/setup`) need?

Phone: iPhone 15 Pro, iOS 27, a-Shell 2.4.0, LocalDevVPN connected, Developer Mode on, no passcode. 2026-12-10.

## What I did

- Installed BariStore 1.3.6 (MIT, github.com/barismd/BariStore) in a-Shell with its one-line curl install, then ran
  `baristore`. a-Shell asked for Local Network permission; I allowed it.
- BariStore's page: step 1 (Wi-Fi and LocalDevVPN) ticked. "Start pairing" opened a PiP window reading
  "Tap Pair with BariStore". Within about 6 s of entering Settings > Privacy & Security > Developer Mode,
  "Pair with BariStore" appeared under Other Devices. I tapped it and Pair.
- The 6-digit code showed in the PiP over Settings. I typed it, the PiP said Paired, and a-Shell printed
  "Paired with iPhone."
- Step 3 of BariStore asks for an Apple ID sign-in, or "Use an enterprise certificate instead", because it signs
  the app on the phone. I did not type the spare Apple ID into a third-party app: 2FA codes go to the person, and
  signing churns the account's certificates. So no install ran.
- Wrote `script/ifz_advert.py`, my own stdlib-only script, to advertise a test name the same way and to accept the
  RPPairing handshake. Written from BariStore's documented advert shape; no BariStore code copied.
- Ran it in a-Shell several times, with and without the silent-audio keep-alive (see What worked).
- Rebooted the phone once with `tools/ui-15.sh reboot`, reconnected LocalDevVPN, and checked Developer Mode again.

## Results

| Check | Result | Note |
|---|---|---|
| Row seen | Yes, once | [row-seen.png](shots/row-seen.png): "Pair with BariStore" under Other Devices, about 6 s after opening the page |
| Pairing done | Yes, once | [code-in-pip.png](shots/code-in-pip.png) and [paired.png](shots/paired.png): code typed, a-Shell said Paired |
| PiP keep-alive | Yes, for a few minutes | a-Shell kept running behind Settings; the code was readable there |
| Test install | No | BariStore needs an Apple ID or enterprise certificate; [baristore-needs-apple-id.png](shots/baristore-needs-apple-id.png). Not run |
| Own script row | No | `ifz_advert.py` showed no "Pair with iFizBoxTest" row in 3 runs, nor after a reboot ([no-row-after-reboot.png](shots/no-row-after-reboot.png)) |

## What worked

- BariStore's pairing, once: row, PiP over Settings, code entry and Paired, all on this phone.
- The keep-alive: a-Shell suspends as soon as Settings is in front (the script's log stopped after 10 sends). Running
  a-Shell's `play` command (a silent 10-minute WAV, also reachable from Python with `os.system`) kept the log steady,
  a line every 10 s, while Settings was in front. An audio pill showed at the top.
- The advert bytes: the 498-byte mDNS record my script builds equals the bytes BariStore's own packet builder makes
  from the same captured fields. A desktop on the LAN received the broadcast copy every 3 s, so the phone does send it.
- SipHash-2-4 in the script matches the reference test vectors.
- Files in: `afcclient --documents AsheKube.app.a-Shell -- put -f`.

## What did not

- The row did not come back after the first success. BariStore's own pairing, run a second time (after pairing once),
  also showed no row, before and after the reboot. So no advert, BariStore's included, showed a row again on this phone.
  The cause is not isolated. Candidates: phone-side state after a pairing, how Settings starts its browse, a-Shell
  restarts.
- So my script's failure is not proof that it lacks something. Its first run on a fresh phone state was never tried,
  because BariStore ran first.
- BariStore's entry did not show in Paired Devices afterwards (only iFizBox and another Mac were listed).
- Ctrl-C does not reach a foreground python in a-Shell. `;` and `&` do not work in a-Shell's shell (no job control),
  and the keyboard does not take `;` either. I stopped the script with `ios kill` and relaunched it. a-Shell restored
  its previous window after the kill.

## What a Python port needs

Size guide from BariStore's Python (lines):

- Pairing side, about 1,550: announcer 279, host 193, identity 112, mdns 104, siphash 48, opack 172, tlv8 41, ways 155,
  netinfo 165, srp 153, crypto 127.
- Device side, about 2,090: rppairing 198, tls_psk 221, tcp 400 (userspace IPv6 TCP over the CDTunnel), xpc 358,
  services 315 (AFC, installation_proxy), session 595.
- Keep-alive and page, about 300: awake, ashell, page.html, plus a PiP page to show the code.
- Total about 3,900 lines of Python, plus tests. Our Rust path is `tools/setup/cli/src/minis.rs` (335 lines), core
  `phone.rs` (170) and the shared steps in `lib.rs` (581), which lean on the idevice crate.
- The Rust binary cannot run in a-Shell (iOS aarch64; only Python and Node get sockets there).
- a-Shell's Python 3.13 has cryptography 3.4.8. The tunnel needs ssl PSK support (BariStore ships its own
  `tls_psk.py`, 221 lines).
- Our site would still serve the signed IPA, so no on-device signing is needed. BariStore's signing and Apple ID
  parts (`install.py` 821 lines, `sign/`, `apple/`) would not be ported.

## Recommendation

Do not start the port yet. BariStore shows the route works on the 15 Pro once: row, PiP, code and pairing. Three
things block a product:

1. The row did not repeat on a second run, even for BariStore itself.
2. The install through 10.7.0.1 was never run.
3. The size is about 3,900 lines.

First, find why the row does not come back: remove the pairing, wait, toggle the Local Network permission, and try a
name never used before. Second, run an install through the tunnel with BariStore, using an enterprise certificate or
a person-supplied Apple ID. Follow-ups are filed in the plan.

## Left behind on the phone

- a-Shell still has BariStore installed (`~/Documents/.baristore` and `~/Documents/bin`).
- My script, the silent WAV and the log were removed from a-Shell's Documents.
- a-Shell keeps its Local Network permission (allowed).
- BariStore holds one pairing record it made (identity named BariStore).
- LocalDevVPN is left disconnected, as at the start. The phone was rebooted once. The screen is locked and the rig
  lock is released.
- Developer Mode is untouched (on).

## Not verified

- The test install through 10.7.0.1.
- Why the row did not come back.
- Whether my script's first run on a fresh phone state shows the row.
- PiP keep-alive for more than a few minutes.
- A passcode-protected phone. This phone has no passcode, so BariStore's passcode prompt was not seen.
- iOS 26 or older.
- Why the BariStore pairing does not show in Paired Devices.

Files: `script/ifz_advert.py` (my stdlib script), `script/run-log-sample.txt` (a sample run log).
