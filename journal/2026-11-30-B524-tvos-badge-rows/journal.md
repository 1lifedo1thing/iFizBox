# B524 tvOS badge in lists and search

Rows get the tvOS badge when the IPA saved platform says tvOS. core/catalog.js judge sets row.tvos from ipaInfo (the IPA wins over the source field); setIpaInfo (saved info at start, app page reads later) re-judges. Test in core/ipainfo.test.js.

**Not verified**: Chromium shot of a search result with the badge: not taken; the row code (browse.js bindRow) is unchanged and reads item.tvos.
