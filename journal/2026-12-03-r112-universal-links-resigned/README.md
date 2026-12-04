# R112: sideloaded mods and ifizbox.com universal links

Answer: Re-signed Instagram and YouTube mods cannot take their site's links. Their sites' AASA files list only the vendor's team and App IDs, so their web links stay in Safari.
Answer: With the usual sideload profile, no copy of iFizBox takes ifizbox.com links, not even ours, because every app gets App ID `S8NFX3A2LT.com.ryha.sideload`, which the site does not list.
Answer: Only a profile whose explicit App ID is `com.ryha.ifizbox` on team `S8NFX3A2LT`, with Associated Domains granted, takes ifizbox.com links. That replacement build is still untested on the 15 Pro.

## What I did

- Read the installed state on the 15 Pro (iOS 27) with `ios apps --all`. Instagram 456.0.0 (`com.burbn.instagram`) and iFizBox 1.4.0 are both re-signed with the sideload profile RSideload (team `S8NFX3A2LT`). That profile gives every app the App ID `S8NFX3A2LT.com.ryha.sideload` and grants `associated-domains` = `*`, a plain string. The installed copies carry no `applinks:` entries, so no links are registered.
- Ran the link taps through `tools/ui-15.sh`: each link typed into a new Note and tapped. I read swcd's decisions live from the pymobiledevice3 syslog.
- Built two disposable copies of the fresh Lite IPA (`native/build.sh ipa`, 1.4.0, app extensions removed). Each claims `applinks:ifizbox.com`, `applinks:www.instagram.com` and `applinks:www.youtube.com`. Both were installed beside the real iFizBox. `com.ryha.r112links` used the sideload profile. `com.ryha.r112links2` used the explicit profile (App ID `S8NFX3A2LT.com.ryha.ifizbox`). installd does not tie `CFBundleIdentifier` to the App ID, so both installed.
- Tried a `?mode=developer` link against our own Tailscale host, with our own AASA served by `tailscale serve`.
- Cleaned up afterwards (see Not verified for what was left).

## Findings

| # | Test | Result |
|---|------|--------|
| 1 | Tap `https://www.instagram.com/instagram/` in Notes, with the installed re-signed Instagram | Opened in Safari, not Instagram. |
| 2 | Tap `https://ifizbox.com/app?id=com.google.ios.youtube`, with the installed iFizBox (no applinks) | Opened the web app in Safari (the YouMod page). |
| 3 | Install a build signed with the explicit profile `ifizbox-links` (App ID `com.ryha.ifizbox`) over the installed iFizBox | installd refused it: `MismatchedApplicationIdentifierEntitlement`, upgrade App ID `S8NFX3A2LT.com.ryha.ifizbox` does not match installed `S8NFX3A2LT.com.ryha.sideload`. Switching routes needs iFizBox uninstalled first, which loses its data. Not done. |
| 4a | Copy `com.ryha.r112links` (sideload App ID) installed; swcd decisions | ifizbox.com = `denied`; www.instagram.com = `denied`; www.youtube.com = `denied`. Tapping the ifizbox.com link in Notes opened Safari. |
| 4b | Copy `com.ryha.r112links2` (App ID `com.ryha.ifizbox`) installed beside the real iFizBox; swcd decisions | ifizbox.com = `sa = approved`, matching the production AASA (App IDs `S8NFX3A2LT.com.ryha.ifizbox`, components `/app` and `/add`). www.instagram.com and www.youtube.com = `denied`. |
| 4c | Same as 4b: tap the ifizbox.com link in Notes | An app opened, not Safari. SpringBoard logged `OpenApplication(sceneID:com.ryha.ifizbox-default)` for MobileNotes with a SharedWebCredentials appLink. The process that started was the real iFizBox (bundle `com.ryha.ifizbox`), which showed its Package-not-found page for `com.google.ios.youtube`. The test copy was not launched. |
| 5 | `?mode=developer` link against our Tailscale host | swcd logged `Skipping domain ... because developer mode is disabled`. The phone never fetched the AASA file. Settings > Developer on iOS 27 has no Associated Domains Development switch (searched the accessibility tree). The sideload profile is not a development profile. Not pursued. |
| - | YouTube itself | Not tested: no YouTube or modded YouTube IPA is installed or on this machine. Only the www.youtube.com claim was tested (row 4). |

## What it means for ifizbox.com links

- Instagram and YouTube mods can never take their site's links when someone else re-signs them. The site's AASA lists the vendor's team and App IDs. swcd approves a domain only when the signed application-identifier (team plus profile App ID) is in that list. No signing route changes that, since developer mode needs the same match. Their web links stay in Safari.
- With the usual sideload route, every app gets App ID `com.ryha.sideload`. No AASA lists it, and it is not any app's bundle ID, so it cannot take links, even for our own domain.
- For ifizbox.com, the only route that works is a profile whose explicit App ID is `com.ryha.ifizbox` on team `S8NFX3A2LT`, with Associated Domains granted (a paid team, with devices listed for a development or ad hoc profile). This is what production `AASA_APP_IDS` already says.
- The link-to-app step goes by the part of the App ID after the team ID. LaunchServices turned the approved App ID `S8NFX3A2LT.com.ryha.ifizbox` into the app whose bundle ID is `com.ryha.ifizbox`, not into the copy that held the entitlement. A copy with another bundle ID is not launched.
- A free Apple ID cannot carry associated-domains at all. A self-signing user's team and App ID are not in our AASA, so their iFizBox copy cannot take ifizbox.com links. The website's Install in iFizBox button remains their path.
- This settles the open part of the F492 journal: the AASA App ID is the profile's App ID, not the bundle ID.

## Not verified

- Real YouTube: no IPA here.
- Real Instagram claiming its own domain: there is no way to match its AASA from here.
- A full build of iFizBox signed with the explicit profile replacing the installed copy. That needs an uninstall of iFizBox, so row 4c opened the installed copy instead of the test copy.
- The iPhone 7 `.deb` (ad hoc ldid, not run).
- The shipped build's own applinks: the installed iFizBox 1.4.0 is wildcard-signed.
- Behaviour when the link is typed in Safari's address bar, or tapped on the same domain's page.

Cleanup done: both test copies uninstalled. My Note was deleted (it sits in Recently Deleted). `tailscale serve` ports 443 and 8788 turned off. Local http server stopped. Phone lock released. Nothing left on the phone. The disposable IPAs and logs were kept in the session scratchpad only, not committed.

Next: check the paid-team signing (Ian-side) on a real explicit-ID iFizBox build, after uninstalling iFizBox on the 15 Pro. If wanted, make the website's `/app` page hand off to `ifizbox://` for installs signed otherwise.
