# R117 Why the "Pair with" row stops after a first pairing (iPhone 15 Pro, a-Shell)

Research only. Phone: iPhone 15 Pro, iOS 27, a-Shell 2.4.0, LocalDevVPN, Developer Mode on, no passcode. 2026-12-10.
Tools: BariStore 1.3.6 (already in a-Shell) and R115's `ifz_advert.py` (copy in `script/`, now with model and flags as
arguments). Shots in `shots/`.

## Answer

The row does not vanish by itself and it is not a name, packet or Settings problem. **A completed pairing is the trigger:
before one, every advert shows a row; after one, no advert does, and none of the cheap changes below brings it back.**
No change I tried brings the row back. Not yet tried: waiting longer than about 10 minutes, and removing the pairing on
the phone (BariStore's pairing is not listed in Paired Devices, so there is no button for it).

## Runs (all with the Developer Mode page opened after the advert started, unless noted)

| # | State | Advert | Row? |
|---|---|---|---|
| A | Phone as left by R115 (rebooted, one old BariStore pairing) | BariStore, fresh identity | **Yes** ([row](shots/r117-e1.png)) |
| B | Same | my script, name never used (`R117Name`) | **Yes** ([row](shots/r117-keep-b.png)) |
| C | Same | my script, reused name `iFizBoxTest`, page left open before the advert | **Yes**, after about 30 s |
| D | Pairing with BariStore completed in this session ([page](shots/r117-e4.png), a-Shell said Paired) | my script, new name `PostPair` | No ([shot](shots/r117-f2.png)) |
| E | After D | page left and re-entered | No |
| F | After D | Settings force-quit and reopened | No |
| G | After D | a-Shell force-quit, script started again, new name | No ([shot](shots/r117-j1.png)) |
| H | After D | a-Shell's Local Network switch off and on, script restarted | No ([shot](shots/r117-l3.png)) |
| I | After D | model `Mac15,6` instead of `Mac17,7` | No ([shot](shots/r117-m1.png)) |
| J | After D | LocalDevVPN disconnected | No |

So the earlier no-row runs of R115 are explained: they all came after the BariStore pairing. R115's reading that "my
script lacks something" is wrong: the same script showed rows in B and C.

## What this rules out

- the name (new or reused), the identity (fresh each run), the Local Network permission, a-Shell restarts, a Settings
  restart, leaving and re-entering the page, the advert's `model` text, the LocalDevVPN tunnel.
- a-Shell's own state: BariStore's first run in this session also showed a row.

## What is left (not verified)

- Waiting longer: the longest gap after the pairing was about 10 minutes (pairing 14:44, last run 14:54). R115's
  reboot test showed no row either (hours later, that session).
- Removing the pairing: no phone button found (Settings does not list BariStore under Paired Devices). Untried:
  Settings > General > Transfer or Reset > Reset > Reset Network Settings (wipes Wi-Fi and VPN setup; judged too
  disruptive for this phone), and `ios` tools on the desktop (lockdown pairing is a different record).
- Whether a pairing made by `tools/setup` (Minis path) also blocks rows: that phone shows "iFizBox" paired and the row
  appeared in run A, so a Mac-type pairing does not block it; only the BariStore kind seems to.
- The other `flags`/`ver` TXT values, and the real pairing's `btAddr` (BariStore sends the fixed `11:22:33:44:55:66`,
  a guess is that the phone dedupes on it).

## Consequence for a Python Phone Setup in a-Shell

One pairing per phone is all it gets; do not count on a second pairing attempt after it. A product would keep the
pairing record (BariStore does, and its later pair-verify works) and never ask to pair again. If a pairing must be
redone, plan on resetting something on the phone, and find what first (follow-up filed).

## Left on the phone

- a-Shell: BariStore as before; my files removed. Local Network permission on (toggled off and on). LocalDevVPN
  disconnected, as at the start. BariStore now holds a second pairing record; Developer Mode untouched.
