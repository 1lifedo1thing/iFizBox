# B537 Revoked certificate before a computer install

- `core/freeroute.js` `savedCertListed`: the saved serial is on the team's list and issued.
- `computer-install.js` `ensureCertificate`, run before signing (the block's `ensure`): listed → go on; revoked/gone → setup again
  (new certificate + profile, saved) and sign with it; no session → error asking to Sign In Again, no IPA made.
- `free-apple-id.js` wires `ensure` (session, setup(ctx), loadFreeIdentity, freeRecord).
- Setup script (`tools/setup/core` `install_failed`): 0xe8008018 says the certificate is revoked, open the website.
- Tests: computer-install.test.js (revoked, gone, no session, no-new-cert), tests.rs (message).

**Not verified**: the flow on a real Apple account/phone (revocation is simulated with a list stub).
