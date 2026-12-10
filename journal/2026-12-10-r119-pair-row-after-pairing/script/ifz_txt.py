#!/usr/bin/env python3
"""R115 experiment: advertise "Pair with <name>" to the phone's own Settings from a-Shell.

Own code, stdlib only. Sends one mDNS response datagram to the phone's own Wi-Fi IPv4 address :5353
every second for the first 30 sends, then every 3 s (unicast; multicast is refused without an entitlement),
listens on a TCP port, answers the RPPairing handshake and logs what the phone sends next. It does NOT do
pair-setup (SRP) and has no install code: the research stopped before both.
The advert's shape (record types, TXT keys, authTag, port range) comes from BariStore's published
docs/pairing.md (MIT, github.com/barismd/BariStore, (c) its authors); no BariStore code was copied.
Extra over the brief's "unicast to the Wi-Fi IP": also sent from a socket bound to 5353 and to the subnet broadcast.
R119 copy: python3 ifz_txt.py [name] [seconds] [model] [flags] [ver] [minVer] [btAddr]
(the TXT values only; the handshake reply still says model Mac17,7)
"""
import base64, json, os, random, socket, struct, sys, threading, time, uuid

NAME = sys.argv[1] if len(sys.argv) > 1 else "iFizBoxTest"
SECS = int(sys.argv[2]) if len(sys.argv) > 2 else 600
MODEL = sys.argv[3] if len(sys.argv) > 3 else "Mac17,7"  # R117: model and flags are arguments, to bisect
FLAGS = sys.argv[4] if len(sys.argv) > 4 else "1"
VER = sys.argv[5] if len(sys.argv) > 5 else "26"  # R119: more TXT values as arguments
MINVER = sys.argv[6] if len(sys.argv) > 6 else "17"
BT = sys.argv[7] if len(sys.argv) > 7 else ""
LOG =os.path.expanduser("~/Documents/r115.log")
M = (1 << 64) - 1


def log(*a):
    line = time.strftime("%H:%M:%S ") + " ".join(str(x) for x in a)
    with open(LOG, "a") as f:
        f.write(line + "\n")
    print(line, flush=True)


def siphash24(key, data):
    k0, k1 = struct.unpack("<QQ", key)
    v0 = k0 ^ 0x736F6D6570736575
    v1 = k1 ^ 0x646F72616E646F6D
    v2 = k0 ^ 0x6C7967656E657261
    v3 = k1 ^ 0x7465646279746573
    rotl = lambda x, b: ((x << b) | (x >> (64 - b))) & M

    def rnd():
        nonlocal v0, v1, v2, v3
        v0 = (v0 + v1) & M; v1 = rotl(v1, 13); v1 ^= v0; v0 = rotl(v0, 32)
        v2 = (v2 + v3) & M; v3 = rotl(v3, 16); v3 ^= v2
        v0 = (v0 + v3) & M; v3 = rotl(v3, 21); v3 ^= v0
        v2 = (v2 + v1) & M; v1 = rotl(v1, 17); v1 ^= v2; v2 = rotl(v2, 32)

    n = len(data)
    for i in range(0, n - n % 8, 8):
        m = struct.unpack_from("<Q", data, i)[0]
        v3 ^= m; rnd(); rnd(); v0 ^= m
    last = data[n - n % 8:] + b"\0" * (7 - n % 8) + bytes([n & 0xFF])
    m = struct.unpack("<Q", last)[0]
    v3 ^= m; rnd(); rnd(); v0 ^= m
    v2 ^= 0xFF
    for _ in range(4):
        rnd()
    return struct.pack("<Q", v0 ^ v1 ^ v2 ^ v3)


def dname(name):
    out = b""
    for lab in name.split("."):
        b = lab.encode()
        out += bytes([len(b)]) + b
    return out + b"\0"


def rr(owner, typ, cls, ttl, rdata):
    return dname(owner) + struct.pack(">HHIH", typ, cls, ttl, len(rdata)) + rdata


def packet(ident, name, alt_irk, port, ip, host, ttl):
    svc = "_remotepairing-pairable-host._tcp.local"
    inst = ident + "." + svc
    tag = siphash24(alt_irk, ident.encode())[:6][::-1]
    txt = [("name", name), ("identifier", ident), ("authTag", base64.b64encode(tag).decode()),
           ("model", MODEL), ("flags", FLAGS), ("ver", VER), ("minVer", MINVER)]
    if BT:  # R119: BariStore's fixed btAddr
        txt.append(("btAddr", BT))
    txt_rd = b"".join(bytes([len(s)]) + s for s in (("%s=%s" % kv).encode() for kv in txt))
    answers = [
        rr(svc, 12, 1, ttl, dname(inst)),
        rr(inst, 33, 0x8001, ttl, struct.pack(">HHH", 0, 0, port) + dname(host)),
        rr(inst, 16, 0x8001, ttl, txt_rd),
        rr(host, 1, 0x8001, ttl, socket.inet_aton(ip)),
    ]
    return struct.pack(">HHHHHH", 0, 0x8400, 0, len(answers), 0, 0) + b"".join(answers)


def wifi_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    s.connect(("8.8.8.8", 80))  # no packet is sent; picks the route's source address
    ip = s.getsockname()[0]
    s.close()
    return ip


def frame(obj):
    b = json.dumps(obj).encode()
    return b"RPPairing" + struct.pack(">H", len(b)) + b


def serve(ls, ident):
    while True:
        c, addr = ls.accept()
        log("tcp connection from", addr)
        threading.Thread(target=session, args=(c, ident), daemon=True).start()


def session(c, ident):
    seq = 0
    buf = b""
    try:
        while True:
            d = c.recv(65536)
            if not d:
                log("tcp closed by phone")
                return
            buf += d
            while buf.startswith(b"RPPairing") and len(buf) >= 11:
                n = struct.unpack(">H", buf[9:11])[0]
                if len(buf) < 11 + n:
                    break
                msg = json.loads(buf[11:11 + n]); buf = buf[11 + n:]
                log("phone frame:", json.dumps(msg)[:300])
                req = msg.get("message", {}).get("plain", {}).get("_0", {})
                if "request" in req and "handshake" in json.dumps(req["request"]):
                    resp = {"response": {"forRequestIdentifier": 0, "_1": {"handshake": {"_0": {
                        "wireProtocolVersion": 26, "minimumSupportedWireProtocolVersion": 8,
                        "deviceOptions": {"allowsPairSetup": True, "allowsPinlessPairing": False,
                                          "allowsIncomingTunnelConnections": False,
                                          "allowsUpgradeOfLockdownPairings": False,
                                          "allowsSharingSensitiveInfo": False},
                        "peerDeviceInfo": {"udid": "", "deviceKVSIncludesSensitiveInfo": False,
                                           "identifier": ident, "name": NAME, "model": "Mac17,7"}}}}}}
                    c.sendall(frame({"message": {"plain": {"_0": resp}}, "originatedBy": "device",
                                     "sequenceNumber": seq}))
                    seq += 1
                    log("answered handshake")
                elif "event" in json.dumps(req):
                    log("EVENT after handshake (pair-setup would start here); stopping this session")
                    c.close()
                    return
            if not buf.startswith(b"RPPairing") and buf:
                log("non-frame bytes:", buf[:60]); buf = b""
    except Exception as e:
        log("session error", repr(e))


def main():
    ident = str(uuid.uuid4()).upper()
    alt_irk = os.urandom(16)
    ip = wifi_ip()
    port = random.randint(49200, 61199)
    host = "ifz-%s.local" % ident[:8].lower()
    ls = socket.socket(socket.AF_INET6, socket.SOCK_STREAM)
    ls.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 0)
    ls.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    ls.bind(("::", port)); ls.listen(4)
    threading.Thread(target=serve, args=(ls, ident), daemon=True).start()
    wav = os.path.expanduser("~/Documents/silence.wav")
    if os.path.exists(wav):  # keep-alive: a-Shell has the audio background mode; `play` is its own command
        def keep():
            rc = os.system("play " + wav)
            log("play ended, rc", rc)
        threading.Thread(target=keep, daemon=True).start()
    u = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    # way 2: the same, from a socket bound to 5353; way 3: the subnet broadcast
    b = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        b.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        b.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEPORT, 1)
        b.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)
        b.bind(("0.0.0.0", 5353))
        log("bound 5353")
    except OSError as e:
        log("bind 5353 failed", e)
        b = None
    bcast = ip.rsplit(".", 1)[0] + ".255"
    log("start", NAME, ident, "ip", ip, "port", port, "bcast", bcast, "for", SECS, "s")
    end = time.time() + SECS
    n = 0
    while time.time() < end:
        pkt = packet(ident, NAME, alt_irk, port, ip, host, 120)
        for label, s, dst in (("eph", u, (ip, 5353)), ("5353", b, (ip, 5353)), ("bcast", b, (bcast, 5353))):
            if s is None:
                continue
            try:
                s.sendto(pkt, dst)
            except OSError as e:
                if n % 10 == 0:
                    log("sendto", label, "failed", e)
        n += 1
        if n % 10 == 0:
            log("sent", n)
        time.sleep(1 if n < 30 else 3)
    for _ in range(2):
        u.sendto(packet(ident, NAME, alt_irk, port, ip, host, 0), (ip, 5353))
    log("done, goodbye sent")


main()
