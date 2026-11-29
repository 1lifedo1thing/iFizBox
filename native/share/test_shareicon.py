"""B513: the share extension carries its own app icon (the share sheet's row drew none).

- Declared: its Info.plist names AppIcon and the loose PNGs.
- Catalogs: AppIcon.car and AppIconLite.car (icon.py, compiled on a Mac) hold their build's icon and are current.
- Built: when native/build.sh has built them, the .deb's and the IPA's .appex pass carfile.icon_problems, the
  same check as the app's own icon."""
import os
import plistlib
import sys
import unittest
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
NATIVE = os.path.dirname(HERE)
sys.path.insert(0, NATIVE)
sys.path.insert(0, HERE)

import brand  # noqa: E402
import carfile  # noqa: E402
import icon  # noqa: E402

BUILD = os.path.join(NATIVE, "build")
APPEX = "PlugIns/%sShare.appex/" % brand.NAME


def read(path):
    with open(path, "rb") as f:
        return f.read()


class Declared(unittest.TestCase):
    def test_info_plist(self):
        text = read(os.path.join(HERE, "Info.plist")).replace(b"$(BRAND_NAME)", brand.NAME.encode())
        primary = plistlib.loads(text)["CFBundleIcons"]["CFBundlePrimaryIcon"]
        self.assertEqual(primary["CFBundleIconName"], "AppIcon")
        self.assertEqual(primary["CFBundleIconFiles"],
                         ["AppIcon%dx%d" % (pt, pt) for pt in (20, 29, 40, 60)])


class Catalogs(unittest.TestCase):
    def test_each_holds_its_builds_icon(self):
        for car, lite in icon.CARS:
            data = read(os.path.join(HERE, car))
            self.assertEqual(carfile.facets(data), ["AppIcon"], car)
            files = {r["file"] for r in carfile.renditions(data) if r["file"].startswith("AppIcon") and r["width"]}
            self.assertTrue(files, car)
            self.assertEqual({f.startswith("AppIconLite") for f in files}, {lite}, car)
            have = {(r["width"], r["scale"]) for r in carfile.renditions(data) if r["file"] in files}
            for pt, scales in carfile.ICON_SIZES.items():
                self.assertEqual({(pt * s, s) for s in scales} - have, set(), "%s %dpt" % (car, pt))

    def test_current(self):
        with open(icon.SOURCES) as f:
            self.assertEqual(f.read(), icon.sources(), "the app icon changed: rerun python3 native/share/icon.py <Mac>")


class Built(unittest.TestCase):
    def check(self, files, lite):
        info = plistlib.loads(files["Info.plist"])
        # the app's own check, but for the App Store's 1024 px picture, which icon.py leaves out of an extension's
        self.assertEqual(carfile.icon_problems(info, files, "", lite), ["Assets.car AppIcon has no 1024 px marketing icon"])
        self.assertEqual(files["Assets.car"], read(os.path.join(HERE, "AppIconLite.car" if lite else "AppIcon.car")))

    def fresh(self, path):
        if not os.path.exists(path) or os.path.getmtime(path) < os.path.getmtime(os.path.join(HERE, "Info.plist")):
            self.skipTest("no fresh native build (tools/check.sh builds it where the toolchain is)")

    def test_deb(self):
        appex = os.path.join(BUILD, "root", "var", "jb", "Applications", brand.NAME + ".app", APPEX)
        self.fresh(os.path.join(appex, "Info.plist"))
        self.check({n: read(os.path.join(appex, n)) for n in os.listdir(appex)
                    if os.path.isfile(os.path.join(appex, n))}, lite=False)

    def test_ipa(self):
        ipa = os.path.join(BUILD, brand.NAME + ".ipa")
        self.fresh(ipa)
        prefix = "Payload/%s.app/%s" % (brand.NAME, APPEX)
        with zipfile.ZipFile(ipa) as z:
            self.check({n[len(prefix):]: z.read(n) for n in z.namelist() if n.startswith(prefix)}, lite=True)


if __name__ == "__main__":
    unittest.main()
