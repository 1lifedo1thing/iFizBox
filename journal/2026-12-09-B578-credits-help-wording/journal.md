# B578 Credits and Help wording

Before (main code, grep of web/app/screens/home.js): line 914 had the Calif row in THANKS; line 896 footer read
"Which jailbreak works on your iPhone and iOS version, and how to run it."

Did: removed the Calif row; changed the Jailbreaking footer to "A throwback to the old JailbreakMe look, for
jailbreaks still to come." Row and Coming Soon kept. Added release-notes/B578.md. No existing test covers either
string (grep found none), so the before/after is the grep output.

After: tools/smoke/open.mjs shots of #/home/help (new footer shown under jailbreakme.dev) and #/home/credits
(Jay Freeman, Teehan+Lax, Riley Testut, Procursus, Dopamine visible).

**Not verified**: the bottom of Credits in a shot (list is cut off by the tab bar; Calif is a plain deleted data
row, and no code refers to it).
