"""R118 driver, run inside a-Shell: install a test IPA through BariStore's own code, headless.

BariStore (already installed in a-Shell, with its pairing record) is used as a library: no web page, no Apple ID.
Needs ~/Documents/r118/cfg.json = {"p12": <base64>, "password": ..., "profile": <base64>} and ~/Documents/r118/test.ipa.
Prints one line per step change, so the output can be read by screenshot.
"""
import json
import os
import sys
import time

sys.path.insert(0, os.path.expanduser("~/Documents/.baristore/app"))
from baristore import app as app_mod, install  # noqa: E402

d = os.path.expanduser("~/Documents/r118")
cfg = json.load(open(d + "/cfg.json"))
store = app_mod.App()
print("paired:", store.i["setup"]["paired"], store.i["setup"]["device_name"])
try:
    print("enterprise:", store.use_enterprise(cfg["p12"], cfg["password"], cfg["profile"]))
except Exception as e:
    print("enterprise failed:", type(e).__name__, e)
    sys.exit(1)
import shutil  # noqa: E402
from baristore import state  # noqa: E402
# BariStore only installs files it received itself: the ones the page uploads into its ipas/ folder.
os.makedirs(state.path("ipas"), exist_ok=True)
path = os.path.join(state.path("ipas"), "added-r118test.ipa")
shutil.copy(d + "/test.ipa", path)
ok = store.spawn("Installing R118 test", None,
                 lambda a: a.install_local(path, install.Options(False, False, "", main_profile=False),
                                           install.Reuse(None, False)))  # 1.3.6 has no signer argument
print("spawned:", ok)
last = None
t0 = time.time()
while time.time() - t0 < 300:
    with store.lock:
        t = dict(store.i["task"] or {})
    cur = (t.get("title"), t.get("step"), t.get("progress"), t.get("error"))
    if cur != last:
        print("%5.1fs" % (time.time() - t0), cur)
        last = cur
    if t.get("done"):
        break
    time.sleep(0.5)
if not t.get("done"):
    print("TIMED OUT after 300 s")
print("END",t.get("title"), "|", t.get("step"), "|", t.get("error"))
