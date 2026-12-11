#!/usr/bin/env python3
"""Live app: the current main web/app in a phone frame, served on port 8102.

Builds tools/concept/build.py --standalone --before none from the main checkout's
web/app into <main>/.runner/live/index.html, serves that folder, and rebuilds
when main's HEAD changes (checked every 60 s). Started by [run.tools.liveapp].
"""
import functools
import http.server
import os
import subprocess
import sys
import threading
import time

PORT = int(os.environ.get("LIVE_PORT", "8102"))
INTERVAL = int(os.environ.get("LIVE_INTERVAL", "60"))


def main_checkout():
    here = os.path.dirname(os.path.abspath(__file__))
    common = subprocess.check_output(
        ["git", "-C", here, "rev-parse", "--path-format=absolute", "--git-common-dir"],
        text=True).strip()
    return os.environ.get("LIVE_MAIN") or os.path.dirname(common)


def head(main):
    return subprocess.check_output(["git", "-C", main, "rev-parse", "main"], text=True).strip()


def build(main, out):
    os.makedirs(os.path.dirname(out), exist_ok=True)
    tmp = out + ".tmp"
    subprocess.run(
        [sys.executable, os.path.join(main, "tools/concept/build.py"), "--standalone",
         "--before", "none", "--app", os.path.join(main, "web/app"),
         "--title", "Live app (main)", "-o", tmp],
        cwd=main, check=True)
    os.replace(tmp, out)


def watch(main, out, seen):
    while True:
        time.sleep(INTERVAL)
        try:
            now = head(main)
            if now != seen:
                build(main, out)
                seen = now
                print("rebuilt at", now, flush=True)
        except Exception as e:  # keep serving the last good build
            print("rebuild failed:", e, flush=True)


def main():
    root = main_checkout()
    out = os.path.join(root, ".runner", "live", "index.html")
    seen = head(root)
    build(root, out)
    threading.Thread(target=watch, args=(root, out, seen), daemon=True).start()
    handler = functools.partial(http.server.SimpleHTTPRequestHandler,
                                directory=os.path.dirname(out))
    http.server.ThreadingHTTPServer(("0.0.0.0", PORT), handler).serve_forever()


if __name__ == "__main__":
    main()
