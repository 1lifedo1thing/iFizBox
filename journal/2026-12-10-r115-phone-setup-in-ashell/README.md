# R115 Phone Setup in a-Shell

Research only. Question: with a-Shell (App Store id 1473805438) and LocalDevVPN on the iPhone 15 Pro, does BariStore's pairing show the "Pair with" row, keep alive with Picture in Picture, and install a test app? Then: what would a Python port of the `tools/setup` phone path need?

## What I did

- Read the R114 journal (iSH did not pass) and the access notes.
- Checked the phone over USB (`ios list`, `ios apps --all`): it is connected and the rig lock is free. Installed apps include LocalDevVPN (`com.jkcoxson.LocalDevVPN`), iSH, Open Minis and Tailscale. **a-Shell is not installed.**
- a-Shell comes only from the App Store, which needs a person's tap and Apple ID sign-in. go-ios cannot install App Store apps, and no a-Shell IPA is available to sideload. So the test could not start.

## Result

Row seen: not tested. Pairing done: not tested. Test install: not tested.

## Not verified

- Everything in the task: the "Pair with" row, the Picture in Picture keep-alive, pairing and a test install in a-Shell. Why: a-Shell is not installed and only a person can install it from the App Store.

## Next

Once a-Shell is installed on the phone, reopen R115. Run BariStore's install script in a-Shell, open Developer Mode, and record whether the row appears, whether pairing completes and whether a test app installs. Then write what a Python port needs.
