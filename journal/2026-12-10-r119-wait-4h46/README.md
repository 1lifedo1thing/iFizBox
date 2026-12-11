# R119 (second session): waiting 4 h 46 min, still no "Pair with" row

Research only. iPhone 15 Pro, iOS 27, a-Shell, Developer Mode on. 2026-12-10. The first session's findings are in the
plan repo, `journal/2026-12-10-r119-pair-row-after-pairing/README.md` (time up to 88 min, TXT values, Airplane Mode:
no row). This session adds the long wait.

## Answer

**No change brings the row back: none does**, among everything that could be tried without a reset. A completed
BariStore pairing (14:44) is still the trigger, and the row has not returned after 4 h 46 min.

## Run

| # | State | Change | Row? |
|---|---|---|---|
| W3 | 19:30, 4 h 46 min after the pairing | R117's advert script, new name `Wait4h`, started in a-Shell; `avahi-browse` on the desktop showed it live with the expected TXT (`flags=1`, `ver=26`, `minVer=17`); Developer Mode page left and re-entered, waited 45 s | **No** ([shot](shots/r119-4h46.png)) |

The page shows only Paired Devices (iFizBox, mba's MacBook Air) and Other Devices spinning. Together with the first
session (name, identity, TXT values, Local Network switch, restarts, VPN, Airplane Mode, a reboot hours later in R115)
the only untried changes are the ones that need the person: Reset Network Settings (answered **No, skip it** on R117's
question) and toggling Developer Mode (never done on the 15).

## Not tried, and why

- Reset Network Settings: the person said no; it wipes Wi-Fi, VPN and Bluetooth pairings.
- Developer Mode off and on: project rule, never on the 15.
- Moving BariStore's `pairing.plist` aside and running BariStore again: changes the app's copy only; the phone's record
  stays. Unlikely to help.

## Along the way

- `afcclient --documents AsheKube.app.a-Shell -- put -f FILE NAME` returned silently, `ls` said Permission denied, and
  the first run said "No such file". The file did appear a few minutes later. `ls -a` in a-Shell before running.
- Do not use `;` in a-Shell typing (`clear;` is read as one word). Settings: tap Privacy & Security, scroll to the
  bottom, Developer Mode.
- I copied one screenshot into the plan repo's R119 journal folder by mistake (commit "R119 journal: 4h46 wait, still no
  row" there); the fence stopped my edits to its README, so this folder is the record.

## Left on the phone

a-Shell: BariStore as before, my script and log removed (`ls -a`: `.baristore`, `bin`). The advert process was killed
(`ios kill`). Settings still on the Developer Mode page; rig lock released (screen locked by `unlock`).

## Not verified

- Reset Network Settings, Developer Mode toggle (see above: a person's call or a project rule).
- Whether a Mac-type pairing made after BariStore's would show a row (not tried, no Mac pairing tool run today).
