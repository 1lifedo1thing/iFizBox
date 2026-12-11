#!/bin/sh
# Drive the local iOS 27.2 Simulator (an iPhone 18 Pro on this desktop, through simbox over x86sim: Apple's own
# simulator runtime on Linux, no Mac). Setup and what it can and can't check: docs/simulator.md.
# One agent at a time: every action needs the UI lock (the same contract as tools/ui-15.sh).
#   tools/ui-sim.sh state             0 free, 75 busy (line 1 = holder), 69 missing (line 1 = why); no lock taken
#   tools/ui-sim.sh lock ME           take the lock (fails, naming the holder, if someone else has it)
#   tools/ui-sim.sh ME boot           boot the device and wait for its Home Screen (about 30 s warm)
#   tools/ui-sim.sh ME shutdown       stop it (frees about 2.5 GB of memory)
#   tools/ui-sim.sh ME tap X Y        tap at screenshot pixels (1206x2622 portrait)
#   tools/ui-sim.sh ME swipe X1 Y1 X2 Y2 [secs]
#   tools/ui-sim.sh ME type TEXT      type into the focused field
#   tools/ui-sim.sh ME open URL       open a URL, e.g. ifizbox://sources or https://example.com in Safari
#   tools/ui-sim.sh ME install APP    install a simulator .app or a device .ipa (the Lite IPA installs)
#   tools/ui-sim.sh ME launch BUNDLE  launch an app; the brand's ID if BUNDLE is omitted
#   tools/ui-sim.sh ME home           Home
#   tools/ui-sim.sh ME shot NAME      screenshot -> ref/sim/screens/NAME.png (or NAME itself when it is a path)
#   tools/ui-sim.sh ME record start NAME [SECS]   record the screen -> ref/sim/videos/NAME.mp4 (or the path NAME),
#                                     in the background, at most SECS seconds (default and limit 300)
#   tools/ui-sim.sh ME record stop    finish the MP4 and print its path
#   tools/ui-sim.sh serve             the browser view (x86sim's hub) in the foreground: 127.0.0.1:8103 here, and
#                                     HTTPS on the tailnet only (tailscale serve, port 10000) for a phone; the
#                                     runner's Tools page starts it (runner.toml [run.tools.simulator])
#   tools/ui-sim.sh unlock ME         stop a recording, go Home and release it; always do this when done, even after
#                                     a failure (IFIZBOX_UI_TIDY=0: just release it). The device stays booted.
# ME is your task ID. A lock unused for 30 minutes is stale and can be taken over. Keep
# `trap 'tools/ui-sim.sh unlock ME' EXIT` beside it in a script; the runner frees a dropped task's locks
# (runner.toml on_exit: tools/ui-release.sh).
set -eu
lock=${XDG_RUNTIME_DIR:-/tmp}/ifizbox-sim-ui.lock  # outside the repo: shared by every worktree on this machine
stale=30
export SIMBOX_HOME=${SIMBOX_HOME:-$HOME/.local/share/simbox/home}
simbox=${IFIZBOX_SIMBOX:-$(command -v simbox || echo "$HOME/.local/share/simbox/venv/bin/simbox")}
dev=${IFIZBOX_SIM_DEVICE:-ifizbox}
port=${IFIZBOX_SIM_PORT:-8103}
ts_port=${IFIZBOX_SIM_TS_PORT:-10000}  # x86sim takes 443, 8443 or 10000; 443 is another service's here

holder() { cat "$lock/owner" 2>/dev/null || echo '?'; }
sb() { "$simbox" -q "$@"; }
case ${1:-} in
  state)
    if [ -d "$lock" ] && [ -z "$(find "$lock/owner" -mmin +$stale 2>/dev/null)" ]; then  # the same stale rule as lock
      echo "$(holder)"; echo "the iOS Simulator is locked by $(holder)"; exit 75
    fi
    [ -x "$simbox" ] || { echo "simbox isn't installed ($simbox): docs/simulator.md"; exit 69; }
    timeout 10 "$simbox" -q native devices --json 2>/dev/null | grep -q "\"name\": \"$dev\"" ||
      { echo "no simulator device named $dev (or simbox didn't answer): docs/simulator.md"; exit 69; }
    echo free; exit 0 ;;
  lock)
    if ! mkdir "$lock" 2>/dev/null; then
      if [ "$(holder)" != "$2" ] && [ -z "$(find "$lock/owner" -mmin +$stale 2>/dev/null)" ]; then
        echo "the iOS Simulator is locked by $(holder) (touched $(date -r "$lock/owner" +%H:%M)); try again later" >&2
        exit 1
      fi
      echo "taking over from $(holder)" >&2
    fi
    echo "$2" > "$lock/owner"
    # the runner slot that holds it, so tools/ui-release.sh frees it when that slot's session ends
    if [ -n "${AGENT_SLOT:-}" ]; then echo "$AGENT_SLOT" > "$lock/slot"; else rm -f "$lock/slot"; fi
    exit 0 ;;
  unlock)
    [ "$(holder)" = "$2" ] || exit 0
    [ "${IFIZBOX_UI_TIDY:-1}" = 1 ] && { timeout 120 sh "$0" "$2" tidy || echo "couldn't tidy the iOS Simulator" >&2; }
    rm -rf "$lock"; exit 0 ;;
  serve)
    # x86sim directly: simbox's serve can't pick the Tailscale port. On the tailnet the owner is known by their
    # Tailscale login (no token); a browser on this desktop needs none at 127.0.0.1. Stopping it (SIGTERM) takes the
    # tailscale serve entry down again. Without Tailscale: this desktop only.
    x86sim=$SIMBOX_HOME/engine/x86sim/current/x86sim.AppImage
    if tailscale status >/dev/null 2>&1; then
      exec "$x86sim" serve run --listen "127.0.0.1:$port" --tailscale --ts-port "$ts_port"
    fi
    exec "$x86sim" serve run --listen "127.0.0.1:$port" ;;
  ''|-h|--help) sed -n '2,27p' "$0"; exit 0 ;;
esac

me=$1; cmd=$2; shift 2
[ "$(holder)" = "$me" ] || { echo "take the lock first: tools/ui-sim.sh lock $me (held by $(holder))" >&2; exit 1; }
touch "$lock/owner"
here=$(cd "$(dirname "$0")/.." && pwd)
# out DIR EXT NAME: NAME as a path when it has a slash or the extension, else DIR/NAME.EXT; always absolute
out() {
  case $3 in */*|*."$2") p=$3 ;; *) mkdir -p "$here/$1"; p=$here/$1/$3.$2 ;; esac
  case $p in /*) ;; *) p=$PWD/$p ;; esac
  mkdir -p "$(dirname "$p")"; echo "$p"
}
recfile=${XDG_RUNTIME_DIR:-/tmp}/ifizbox-sim-recording  # the MP4 being recorded, for record stop

case $cmd in
  boot)  # x86sim refuses a boot while the load is over 2x the CPUs or memory is short: wait up to 5 min for that
    sb native boot "$dev" --wait-slot 300 --timeout 300 >/dev/null && echo "booted $dev" ;;
  shutdown) sb native stop "$dev" >/dev/null && echo "stopped $dev" ;;
  tap) sb native tap "$dev" --x "$1" --y "$2" >/dev/null ;;
  swipe) sb native swipe "$dev" --coords "$1" "$2" "$3" "$4" --ms "$(python3 -c "print(round(${5:-0.3}*1000))")" >/dev/null ;;
  type) sb native type "$dev" "$1" >/dev/null ;;
  open)  # x86sim directly: simbox refuses a bare scheme such as ifizbox://
    "$SIMBOX_HOME/engine/x86sim/current/x86sim.AppImage" --phone "$dev" openurl "$1" >/dev/null ;;
  install)
    case $1 in /*) app=$1 ;; *) app=$PWD/$1 ;; esac
    sb native install "$dev" "$app" >/dev/null && echo "installed $1" ;;
  launch)
    [ $# -gt 0 ] || { . "$here/native/brand.env"; set -- "$BRAND_BUNDLE_ID"; }
    sb native launch "$dev" "$1" >/dev/null ;;
  home) sb native button "$dev" home >/dev/null ;;
  shot)
    p=$(out ref/sim/screens png "$1")
    sb native screenshot "$dev" --out "$p" >/dev/null && echo "$p" ;;
  record)
    case ${1:-} in
      start)
        p=$(out ref/sim/videos mp4 "$2")
        # x86sim encodes with h264_nvenc whenever `ffmpeg -encoders` lists it, and Arch's ffmpeg lists it with no
        # NVIDIA driver: then the MP4 stays empty. Without libcuda, an ffmpeg shim hides NVENC so it takes libx264.
        if ! ldconfig -p 2>/dev/null | grep -q 'libcuda\.so\.1' && real=$(command -v ffmpeg); then
          shim=${XDG_RUNTIME_DIR:-/tmp}/ifizbox-sim-bin; mkdir -p "$shim"
          printf '#!/bin/sh\ncase " $* " in *" -encoders "*) "%s" "$@" | grep -v nvenc; exit 0 ;; esac\nexec "%s" "$@"\n' \
            "$real" "$real" > "$shim/ffmpeg"
          chmod +x "$shim/ffmpeg"; PATH=$shim:$PATH; export PATH
        fi
        sb turbo record start "$dev" --out "$p" --max "${3:-300}" >/dev/null && echo "$p" > "$recfile" &&
          echo "recording to $p (tools/ui-sim.sh $me record stop)" ;;
      stop)
        sb turbo record stop "$dev" >/dev/null
        cat "$recfile" 2>/dev/null; rm -f "$recfile" ;;
      *) echo "record start NAME [SECS] | record stop" >&2; exit 2 ;;
    esac ;;
  tidy)  # unlock runs it: a recording finished, Home Screen. Only when the device is booted.
    sb native devices --json 2>/dev/null | python3 -c 'import json,sys; sys.exit(not any(d["name"] == sys.argv[1] and d["state"] != "off" for d in json.load(sys.stdin)))' "$dev" || exit 0
    [ -f "$recfile" ] && { sb turbo record stop "$dev" >/dev/null 2>&1 || true; rm -f "$recfile"; }
    sb native button "$dev" home >/dev/null 2>&1 || true ;;
  *) echo "unknown command: $cmd" >&2; exit 2 ;;
esac
