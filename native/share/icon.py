"""B513: the share extension's own icon catalog, so the share sheet has an icon to draw for its row.

The catalog holds only AppIcon (the app's primary set, icon/alternates.py: light, dark, tinted), not the app's
themes, whose 23 MB would go into the app twice, and no 1024 px pictures (the App Store's; with them each .car was
over 2 MB, past the repo's 1 MB limit, and the share sheet draws 180 px at most). Only Apple's actool writes a .car, so it is compiled on a Mac and
committed: native/share/AppIcon.car (the .deb's) and AppIconLite.car (the IPA's, with the LITE sash). share/build.sh
copies one into the .appex as Assets.car. Rerun after the app's primary icon changes (test_shareicon.py notices):

    python3 native/share/icon.py <Mac's ssh host>     compile both on the Mac, copy back, write icon.sources
"""
import hashlib
import io
import json
import os
import subprocess
import sys
import tarfile
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ICON = os.path.join(os.path.dirname(HERE), "icon")
sys.path.insert(0, ICON)
import alternates  # noqa: E402

CARS = (("AppIcon.car", False), ("AppIconLite.car", True))
SOURCES = os.path.join(HERE, "icon.sources")
ACTOOL = ("env DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer xcrun actool --platform iphoneos "
          "--minimum-deployment-target 15.0 --target-device iphone --app-icon AppIcon "
          "--errors --warnings --output-format human-readable-text")
EXPECTED = ("A 1024x1024 app store icon is required", "A 60x60@2x app icon is required")


def files(lite):
    """The set's pictures, as alternates.write_set takes them: light and dark at every size, tinted at 60 pt."""
    stem = "AppIconLite" if lite else "AppIcon"
    out = [f for f in alternates.primary_files(lite) if f[3] != "1024x1024"]
    out += [("%sTinted60x60@%dx.png" % (stem, s), alternates.tinted_src(pt, s), "tinted", "%dx%d" % (pt, pt), s)
            for pt, s in alternates.ALT_SIZES]
    return out


def catalog(dest, lite):
    """dest/Assets.xcassets with the one set, AppIcon."""
    cat = os.path.join(dest, "Assets.xcassets")
    os.makedirs(cat)
    with open(os.path.join(cat, "Contents.json"), "w") as out:
        json.dump({"info": {"author": "xcode", "version": 1}}, out)
    alternates.write_set(os.path.join(cat, "AppIcon.appiconset"), files(lite))
    return cat


def sources():
    """The icon.sources text: sha256 of every PNG the two catalogs are built from."""
    paths = sorted({f[1] for _, lite in CARS for f in files(lite)})
    lines = []
    for p in paths:
        with open(p, "rb") as f:
            lines.append("%s  %s\n" % (hashlib.sha256(f.read()).hexdigest(), os.path.relpath(p, ICON)))
    return "".join(lines)


def ssh(host, command, **kw):
    return subprocess.run(["ssh", host, command], check=True, timeout=600, **kw).stdout


def compile_on(host):
    for car, lite in CARS:
        with tempfile.TemporaryDirectory() as work:
            catalog(work, lite)
            tar = io.BytesIO()
            with tarfile.open(fileobj=tar, mode="w") as t:
                t.add(os.path.join(work, "Assets.xcassets"), "Assets.xcassets")
        remote = ssh(host, "mktemp -d", capture_output=True).decode().strip()
        if not remote.startswith("/") or any(c.isspace() for c in remote):
            sys.exit("share icon: unexpected temp dir from %s: %r" % (host, remote))
        try:
            ssh(host, "tar -C %s -xf -" % remote, input=tar.getvalue())
            log = ssh(host, "cd %s && mkdir out && %s --compile out --output-partial-info-plist partial.plist "
                            "Assets.xcassets 2>&1" % (remote, ACTOOL), capture_output=True).decode()
            # as icon/assets.sh: a set actool didn't take whole is a broken icon
            # except its asking for the 1024 px store icon left out above (and with it, 60pt @2x, which is there:
            # test_shareicon.py reads every size back)
            left = [line for line in log.splitlines() if not any(w in line for w in EXPECTED)]
            if any("warning:" in line.lower() or "error:" in line.lower() for line in left):
                sys.exit("share icon: actool complained:\n" + log)
            data = ssh(host, "cat %s/out/Assets.car" % remote, capture_output=True)
            with open(os.path.join(HERE, car), "wb") as f:
                f.write(data)
            print("share icon: wrote native/share/%s (%d bytes)" % (car, len(data)))
        finally:
            ssh(host, "rm -rf %s" % remote)
    with open(SOURCES, "w") as f:
        f.write(sources())


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    compile_on(sys.argv[1])
