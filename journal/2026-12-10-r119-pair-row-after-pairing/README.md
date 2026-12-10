# R119 Bringing back the "Pair with" row on the iPhone 15 Pro after a BariStore pairing

Research only, no product change. Phone: iPhone 15 Pro, iOS 27, a-Shell 2.4.0, Developer Mode on, no passcode. 2026-12-10.
Tools: BariStore (already in a-Shell) and R117's advert script, now `script/ifz_txt.py` with name, seconds, model, flags,
ver, minVer and btAddr as arguments (`python3 ifz_txt.py NAME SECS MODEL FLAGS VER MINVER BTADDR`). Shots in `shots/`.

## Answer

No change I tried brings the row back. None of the cheap, reversible ones works. The one untried option is Reset Network
Settings, which needs the person's OK, so it is filed as a question and not done.

## Runs

All runs: the advert was verified live from the desktop with avahi-browse showing the right TXT values. The Developer
Mode page was opened after the advert started and waited 40-45 s. No row in any run. The page shows only Paired Devices
(iFizBox and mba's MacBook Air) and Other Devices spinning.

| # | State | Change | Row? |
|---|---|---|---|
| W | 65 min after the pairing (15:49), name Wait1h | waiting over an hour | No ([shot](shots/r119-c1.png)) |
| W2 | 75 min (15:59), page left and re-entered at 16:00 | wait and re-enter | No ([shot](shots/r119-e2.png), [shot](shots/r119-e3.png)) |
| V1 | about 80 min | TXT flags=0, ver=17, minVer=8 | No ([shot](shots/r119-v1.png)) |
| V2 | | TXT btAddr=11:22:33:44:55:66 (BariStore's fixed value) added | No ([shot](shots/r119-v2.png)) |
| V3 | | model iPad14,1, flags=3, ver=27, minVer=26 | No ([shot](shots/r119-v3.png)) |
| A | 16:10 | Airplane Mode on for about 15 s, then off (Wi-Fi back), a-Shell restarted, new name AfterAir | No ([shot](shots/r119-w4.png)) |

The last check was at 4:12 pm, 88 minutes after the pairing (14:44). Together with R117 (name, identity, Local Network
switch, restarts, model, VPN) and R115's reboot (hours later), this covers: time over an hour, TXT values, the network
toggle, and a reboot.

## Not possible / not tried

- No button removes BariStore's pairing: it is not listed in Paired Devices.
- Reset Network Settings: not done. It wipes Wi-Fi passwords, the VPN setup (LocalDevVPN) and Bluetooth pairings, and this
  machine does not know the Wi-Fi password. Asked the person; the answer "none does" holds for everything tried except
  this, and stands if the person says No.
- Developer Mode off and on: not done. Project rule: never toggle it on the 15.
- Not tested: waiting several hours without a reboot; a pairing made by a Mac-type host after BariStore's.
- Whether the row would come back if the same BariStore pairing record were replaced by re-pairing: impossible without
  the row.

## What went wrong along the way (for the next person)

- `afcclient --documents AsheKube.app.a-Shell -- put` returned rc 0 with no output, but the file did not appear in
  a-Shell (ls on / says Permission denied). Not isolated: R117 and R115 used it successfully earlier today.
  The workaround that works: base64 the file, type it into a-Shell in 1000-character chunks with `echo CHUNK >> b.txt`
  through tools/ui-15.sh type, then `base64 -d b.txt > file`, and compare `wc -c`.
  a-Shell's keyboard takes no `;`, and `curl` to the desktop's Tailscale IP hangs (the phone cannot reach desktop
  ports). Ctrl-C does not stop it: kill the app with `ios kill AsheKube.app.a-Shell` and relaunch.
- Settings was reached by searching "Developer Mode", opening the Analytics result, going back, scrolling two swipes,
  then the Developer Mode row. The prefs: URL gives an error.
- The first run (script missing, so no advert) was invalid and is not counted.

## Consequence for a Python Phone Setup in a-Shell

Unchanged from R117: one pairing per phone. Keep the record and never ask to pair again.

## Left on the phone

- a-Shell: BariStore as before. All my files removed (checked with ls -a: only .baristore and bin).
- Airplane Mode off, Wi-Fi Hayden, Developer Mode on, VPN not connected, as at the start.
- Screen locked, rig lock released.

## Not verified

- Reset Network Settings and any hours-long wait (see above).
- Whether the pairing record that remotepairingd keeps (not visible on the phone) can be cleared some other way.
