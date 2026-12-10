# R114 Phone Setup in iSH

Research only. Question: can our `tools/setup` command run inside iSH (App Store id 1436902243) on the iPhone 15 Pro (iOS 27) with LocalDevVPN, so that the "Pair with iFizBox" row appears, pairing works, and a test app installs? If iSH fails, look at a-Shell (id 1473805438) and BariStore (github.com/barismd/BariStore, MIT), which pairs and installs from Python.

## What I did

- Built the setup command for i686 musl: `rustup target add i686-unknown-linux-musl`, then `cargo build --locked --release --manifest-path tools/setup/cli/Cargo.toml --target i686-unknown-linux-musl` with the C and linker variables for that target. It builds cleanly in about 50 s into a static 32-bit ELF of 2.7 MB. `tools/setup/release.sh` has no i686 target yet (it has linux-x86_64, linux-arm64, windows, macos).
- Ran the binary in iSH (Alpine, i686 emulation, kernel reported as "4.20.69-ish"). iSH was already installed on the phone with LocalDevVPN. `--help` runs. The binary was fetched with busybox wget. The desktop LAN IP gave no connection from iSH; the Tailscale IP worked while Tailscale was on. Tailscale and LocalDevVPN cannot both be up. iSH asked for Local Network permission on first LAN use.
- Checked the routes and the multicast support from iSH with python.

## What works

- The binary runs in iSH.
- With LocalDevVPN connected, the phone's own services are reachable from iSH: `nc -z 10.7.0.1 62078` and `10.7.0.1:49152` succeed (22, 80 and 49153 are refused). So the install side (RemotePairing tunnel through 10.7.0.1) has a route.
- Fetching the binary into iSH with busybox wget works over the Tailscale IP while Tailscale is on. The desktop LAN IP did not connect from iSH.

## What doesn't

- iSH has no multicast. In python, `sendto` to 224.0.0.251:5353 fails with EHOSTUNREACH (113). `IP_ADD_MEMBERSHIP` and `IP_MULTICAST_TTL` fail with EINVAL, and `SO_REUSEPORT` fails with EINVAL, so python zeroconf cannot start. Same result with the VPN off.
- No Open Minis tools exist in iSH (no minis-bonjour, apple-speak, apple-notification). So `inside()` in src minis.rs is false, and the setup command would take its USB computer path, not the phone path.
- The "Pair with iFizBox" row never appeared. I sent a hand-built mDNS packet from iSH to the phone's own Wi-Fi address on port 5353 (python 3.9, the send succeeded), with Developer Mode open for about 2 minutes. I tried a made-up identifier and then a valid UUID. No row showed. The cause is not isolated: it could be my hand-made packet (the authTag was a dummy, and the SRV port had no listener) or iSH's socket layer.
- Phone-to-desktop UDP over the LAN never arrived, so I could not watch the packet on the wire. It is unknown whether the desktop firewall or iSH is the cause.
- iSH is suspended a few seconds after it leaves the foreground. A heartbeat file written every second showed a 19 to 24 s gap while Settings was in front. The Developer Mode row has to be watched in Settings, so the advert would have to keep running in the background.
- iSH's documented keep-alive is `cat /dev/location > /dev/null &`. It needs Location Services on, and iSH set to "Always" in Settings > Privacy & Security > Location Services > iSH. The in-app prompt did not appear, so I set it in Settings. With both, the heartbeat showed no gaps with Settings in front. That is a heavy ask of a user (global Location Services, Always) for a setup tool.
- Pairing code display: Open Minis shows the code as a notification. iSH has no notification or Picture-in-Picture path, so the code would have to be read from the terminal while iSH is in the background, which is not possible.

## What a-Shell would need (BariStore)

a-Shell was not on the phone and was not installed. An App Store install needs a person's tap and sign-in, and I did not try it. I read BariStore's code and docs instead. Its docs/pairing.md is device-proven in a-Shell on an iPhone 14 (iOS 27.2.1).

- BariStore runs in a-Shell's Python 3.13 (stdlib sockets, cryptography). It keeps a-Shell alive with Picture in Picture and silent audio, and it shows the pairing code in a Picture-in-Picture window.
- Its docs say multicast is refused for apps without the multicast entitlement. A unicast mDNS response datagram sent to the phone's own Wi-Fi IPv4 address on port 5353 (or the subnet broadcast, or its own IPv6) is accepted by mDNSResponder and makes "Pair with <name>" appear in Settings > Privacy & Security > Developer Mode. Loopback and VPN addresses do not work. The advert must be re-sent about every 1 s while the Developer Mode page is open, because mDNSResponder only takes unsolicited records while its browse question is open. TTL is 120 s.
- Advert shape: service type `_remotepairing-pairable-host._tcp`, TXT keys name, identifier, authTag, model, flags, ver, minVer, an SRV record to a TCP port in 49200 to 61199, and an A record with the Wi-Fi IP.
- After the row, it does RPPairing pair-setup in Python (SRP-6a, TLV8), then installs through LocalDevVPN and 10.7.0.1.
- Its install script is `curl -fsSL https://barismd.github.io/BariStore/install.sh | sh`.

Our setup command would need, in a-Shell:

- a-Shell is aarch64 iOS. No Linux ELF can run there, and only Python and Node have sockets (WebAssembly through wasm3 has no sockets). So the Rust `tools/setup` cannot run there as it is.
- A Python port of the phone path: unicast mDNS announce, the pair-setup host, the tunnel, and the install. Or a WASI build, which would still need sockets.
- Picture-in-Picture and audio keep-alive, and a place to show the pairing code.

## Recommendation

iSH does not pass today. The firm reasons: no multicast, it is suspended in the background without a Location Services workaround, and it has no way to show the pairing code. (The missing row is weaker evidence: my hand-made packet is not our setup code.) The i686 build works, so adding an i686 target to `tools/setup/release.sh` is cheap if iSH is ever revisited; not queued. Do not offer Install Without a Computer for iSH.

Neither shell passed end to end, so no website change is filed.

a-Shell is the candidate route, because BariStore's docs say the unicast advert and the keep-alive work on an iPhone. It would be a Python port, not our Rust binary, and its viability for us is unverified on our phone.

## Left behind on the phone

State was restored after the test:

- iSH: my files and the python3 package were removed. iSH now has a fresh Alpine session.
- iSH location permission set back to "Ask Next Time". Location Services turned back off.
- iSH keeps the Local Network permission I granted (left on).
- LocalDevVPN left disconnected, as it was at the start.
- Phone unlocked from the rig lock.

## Not verified

- The "Pair with iFizBox" row never appeared from iSH. The cause was not isolated (hand-made packet or iSH socket layer).
- Pairing and the test-app install never ran from iSH or a-Shell.
- a-Shell never ran on the phone. It was not installed, and an App Store install needs a person.
- Whether our Rust binary's own pairing code works under i686 emulation. That was not reached.
- Desktop-side packet capture. There was no root, so it was not done.
