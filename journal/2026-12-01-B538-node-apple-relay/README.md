# B538 node.mjs Apple relay

Done: APPLE_RELAY passed into env; server.on("upgrade") forwards only ANISETTE_HOSTS + /v3/provisioning_session over TLS (relay on, same-origin only); Apple Root CA (worker/apple-root-ca.pem, SHA-256 B0B1730E...F024, from apple.com/appleca) added to the trust list for *.apple.com via guardedFetch caFor. Found the relay used global fetch, not env.FETCH, so index.js now passes env.FETCH (also puts relay fetches behind the SSRF guard). Test in worker/test.mjs reached GiveIdentifier live.

**Not verified**: browser end-to-end free Apple ID sign-in through the self-hosted server (no phone run).
