# B574: every row "refused every connection through iFizBox VPN"

**Reproduced: no.** The 15 Pro wasn't driven; the log of the user's failing run (12:39, cellular, no Wi-Fi) wasn't kept,
only screenshots. An earlier run the same hour (12:10, 3 apps) went through the same VPN fine.

## Reading
`route_refused` (IDevice.findRemotePairingPort) = RemotePairing ports and lockdown's 62078 all refused at 10.7.0.1. The
extension routes only 10.7.0.1 into the loop; without our utun carrying 10.7.0.0 that address leaves by the default
route, and cellular turns it down at once (B316 point 3 measured the same). `LocalVPN.start()` trusted NEVPNStatus
(.connected, also the cached copy) as "route is there", so a run whose tunnel was connected but not (or no longer)
carrying the address failed every row the same way.

## Fix (a guess at the cause, unproven on a phone)
- `LocalVPN.routeUp(wait:)`: our utun with IPv4 10.7.0.0 is up.
- start(): a cached "connected" counts only when routeUp; a connected status without the interface is taken down and
  started again; a fresh start that connects but shows no interface in 3 s counts as a stall (`.timeout`), so the
  existing second start runs. The log says each case ("says connected but has no tunnel interface").
- Test: `native/test_localvpn.py` reads the order of those steps as text (the rest needs a device).

## Not verified
- That this was the cause: no device run, no log of the failure. If it recurs, the log line above says it was this.
- Swift build of the change: left to `tools/check.sh`.
