# B545: shared app links unfurl with the App Store entry when the source can't be read

Result: fixed in code and tests; the live check is not done.

- A source on the site's own domain is read through `env.ASSETS` (`appMeta`'s `assets` option), not fetch.
- When the source can't be read (403, 522, odd body) or lacks the app, `lookupApp` asks the iTunes lookup by bundle ID
  for name, description and icon; the source's name becomes its host. Only then the generic card.
- Tests (`worker/src/appmeta.test.js`): fake 403 source + fake lookup, app missing from a readable source, no lookup hit,
  own-domain source through a fake ASSETS that throws on fetch.

**Not verified**
- `curl -A Discordbot` of the two links on the live site: needs the Worker deployed, which happens after the merge.
  Run both links after release and look for rewritten og:title / og:image.
- The lookup is fetched with the Worker's fetcher, not cached at the edge like `/api/applookup`; only a 5-minute
  in-memory cache. Not measured under load.

Next: after deploy, curl the two links and confirm.
