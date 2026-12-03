# F491: link previews for shared app links

Done: `worker/src/appmeta.js`. For `GET /app?id=&source=` the Worker reads the source's JSON (env.FETCH, public hosts
only via `blockedHost`, 8 MB cap, 5 s timeout, 5-minute in-isolate cache), finds the app by bundle ID and rewrites
index.html's title, description, og:title/description/url/image and twitter:card (summary). Anything that fails leaves
the normal page. Wired in `worker/src/index.js` before the static-assets fallthrough.

Choices: plain string edits instead of HTMLRewriter (node.mjs, the self-hosted server, has none; the page is small).
index.html has no twitter:title/image tags (they fall back to og:), so only og: ones are written; og:image:width/height/alt
are removed when the app's icon replaces the picture.

Check: `node --test worker/src/appmeta.test.js` (fake source, fallbacks, private hosts, cap, cache) passes. Real source:
`appMeta` against https://apps.altstore.io/ for com.rileytestut.AltStore gave the app's name, description and icon.

**Not verified**: the deployed Worker with a real unfurl (iMessage/Discord/Slack) and `curl` through a running Worker:
no deploy from here. The test file is not in the gate (`tools/check.sh` runs `worker/test*.mjs`, `node --test web/app`);
adding it is outside this task's files.

Next: have tools/check.sh run `node --test worker/src`.
