# R124: weekly renewal with a Personal Automation (Time of Day, Run Immediately)

## Question

Can a Personal Automation (Time of Day, Run Immediately, every 5 or 6 days) that opens a
`livecontainer://livecontainer-launch?bundle-name=...` URL make the LiveContainer guest (Lite, the sideload app) re-sign
and reinstall LiveContainer weekly? Does it run unattended on iOS 27 with the phone locked, and what happens when the
pairing and loopback route is missing?

Verdict: the Shortcuts half fires and runs with no prompt, but only a phone with no passcode (which is not really
locked) ran it by itself. On a passcode phone the run waits for the
person to unlock, so it is not unattended. The LiveContainer half was not tested. Background: the earlier spike is in
[the R120 notes](../2026-12-10-r120-livecontainer-guest-spike/notes.md).

## What I did

Device: iPhone 15 Pro, iOS 27.0.1, driven with `tools/ui-15.sh` and WebDriverAgent (WDA).

LiveContainer was not installed (R120 cleaned the phone up), so I tested the Shortcuts half with a stand-in URL,
`prefs:root=General`, which opens Settings > General. It goes through the same Open URLs action that a
`livecontainer://` URL would use.

1. Built the automation by hand in Shortcuts: a Time of Day trigger, an Open URLs action with the stand-in URL, the
   trigger's Automation switch on (this is Run Immediately: no ask-before-running), and Notify off.
2. Run A: no passcode, screen off (locked) at the trigger time.
3. Run B: a temporary passcode turned on (Settings > Face ID & Passcode > Turn Passcode On), screen locked, at the
   trigger time. Then I typed the passcode on the lock screen.
4. Turned the passcode off again, then deleted the automation and its shortcut.

## Results

| Question | Answer | How observed |
|---|---|---|
| Does Time of Day fire on iOS 27 with the app closed? | Yes, at the set minute, both runs (8:24 PM and 8:31 PM) | WDA `activeAppInfo` changed; screen woke |
| What is Run Immediately on iOS 27? | The trigger's "Automation" switch (on by default), with "Notify" off. No confirmation and no banner asking to run | Trigger settings in the editor; the action ran with no prompt |
| No passcode, screen off: does the run open the URL? | Yes. The screen woke and Settings > General opened at once, no unlock | Run A; WDA frontmost app |
| Passcode on, screen locked: does the run open the URL? | No, not at the trigger time. The phone woke to the Enter Passcode screen and stayed there (frontmost app SpringBoard). After typing the passcode the action completed and Settings > General opened at once | Run B; screenshot r124-ai (passcode prompt), r124-aj (Settings after unlock) |
| How long does iOS wait for an unlock before giving up? | Not measured. I unlocked about 1 minute after the trigger | Run B timing |
| Can it repeat every 5 or 6 days? | The trigger's Repeat > Custom has Frequency Daily, Weekly, Monthly and "Every N days" with a picker (1, 2, 3, ...), so 5 or 6 can be set | Opened the picker only (r124-q, r124-r); no days waited |
| Does the Shortcuts URL route work where WDA's does not? | Yes. The Open URLs action opened the scheme. WDA's own open-URL call for `prefs:` is refused on iOS 27 with LSApplicationWorkspaceErrorDomain 115 | Run A and Run B vs. the WDA call |
| What happens when the pairing and loopback route is missing? | Not answered. Needs LiveContainer installed | Not tested (see Not verified) |

A phone with no passcode has no real lock, so Run A does not answer the locked question for a normal user's phone.
Run B is the closer test, and it shows the run waits for the person.

## What broke or surprised me

- In this iOS 27 Shortcuts, the Automation tab's + opens a New Shortcut editor. Triggers are added from the action
  picker's Automation category (Time of Day...).
- An automation cannot be deleted from the Automation list. Long-press gives only Edit Shortcut and Automation, and the
  filter menu is All, Turned On, Turned Off. To remove it, I removed the trigger with its X in the editor. That turns
  it into a plain shortcut, which I then deleted from All Shortcuts > Select > trash.
- Swiping on the automation card only toggles its switch off.

## State left behind

- The temporary passcode turned off again. Settings shows "Turn Passcode On".
- Automation and the Open URLs shortcut deleted. All Shortcuts is back to its 7 shortcuts.
- Phone lock released with `tools/ui-15.sh unlock`.
- LiveContainer was not installed and nothing was signed.
- Screenshots are in `ref/15/screens/r124-*.png`. They are not committed (`ref/` is gitignored).

## Next

- Filed as R125: test the LiveContainer half. The `bundle-name` value is the guest's folder name (R120 found
  `com.ryha.ifizbox.app`). Install LiveContainer as R120 did, make the automation open
  `livecontainer://livecontainer-launch?bundle-name=com.ryha.ifizbox.app`, and see what the guest does without the
  pairing and loopback route.
- The guest must also act on being launched. Lite has no renew action yet, so one is needed first.
- Recommendation: a passcode phone waits for an unlock, so pick a time the person is likely to unlock soon after
  (for example morning). Design the guest to renew when it is next opened if the automation did not get through,
  rather than relying on the automation alone.

## Not verified

- That `livecontainer://livecontainer-launch?bundle-name=...` launched from an automation reaches the guest. Needs
  LiveContainer installed, and R120's free-ID signing flow to do it.
- What the guest does when the pairing and loopback route (LocalDevVPN) is missing.
- Whether a guest launched in the background by an automation can run a self-install.
- The maximum time a locked run waits for an unlock.
- A real multi-day repeat (5 or 6 days) actually firing.
- Behaviour on iOS before 27.
- Unlock with Face ID: the test phone has no face enrolled, so only a passcode unlock was seen.

Reason: LiveContainer was removed after R120, and reinstalling it needs R120's free-ID signing flow. That was out of
scope for this session. No person was needed for the tests that were run.
