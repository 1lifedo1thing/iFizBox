# iOS Simulator on the Linux desktop

An iPhone 18 Pro on iOS 27.2 runs on this desktop with no Mac: [simbox](https://github.com/anshpay/simbox) (MIT)
drives [x86sim](https://github.com/x86sim/x86sim) (GPL-3.0), which runs Apple's own ARM64 simulator runtime on x86-64
Linux, its graphics on the GPU through Vulkan. Agents drive it with `tools/ui-sim.sh` under its lock, like the
phones; the runner's Tools page lists it as **iOS Simulator** with a live browser view.

## What it can check, and what it can't

It is a real iOS 27.2 with a real network (it reaches the internet and the LAN like any desktop program), so it can
check:

- the web view: Safari or the app's WKWebView showing `web/app/`, iOS WebKit's own rendering and bugs;
- layout on a Dynamic Island phone: safe areas, the status bar, rotation, Dynamic Type, dark mode;
- the launch screen, with a build of the app installed on it;
- live sources, deep links (`ifizbox://…`) and real examples, for screenshots and screen recordings (marketing,
  README).

It can't check anything that needs a real device: signing and provisioning profiles, installd and installing other
apps, VPN and pairing, the jailbreak (root helper, apt), push notifications from Apple, Home Screen icon caching. The
iPhone 15 Pro (`docs/iphone15.md`) stays the test phone for the Lite build and the iPhone 7 (`docs/iphone7.md`) for
the jailbreak build; web changes are still checked in Chromium first (AGENTS.md). The simulator replaces the Mac
Simulator route (ssh to the MBA) for layout and launch-screen checks.

## Using it

```sh
tools/ui-sim.sh state                    # 0 free, 75 busy (line 1 = holder), 69 missing
tools/ui-sim.sh lock T99
trap 'tools/ui-sim.sh unlock T99' EXIT   # in a script
tools/ui-sim.sh T99 boot                 # waits for the Home Screen: 1.5 to 2.5 min while other agents build
tools/ui-sim.sh T99 open https://ifizbox.com
tools/ui-sim.sh T99 shot home            # ref/sim/screens/home.png, 1206x2622
tools/ui-sim.sh T99 tap 603 1311         # screenshot pixels
tools/ui-sim.sh T99 swipe 603 2000 603 800 0.3
tools/ui-sim.sh T99 install path/to/App.app   # a simulator build (an .ipa also works)
tools/ui-sim.sh T99 launch               # the brand's bundle ID
tools/ui-sim.sh T99 shutdown             # frees about 2.5 GB
tools/ui-sim.sh unlock T99               # stops a recording, goes Home; the device stays booted
```

`boot`, `shutdown`, `shot` and `record` need only simbox, the runtime and the device. `tap`, `swipe`, `type`,
`home`, `open`, `install` and `launch` also need Apple's simulator parts (Setup, below): without them x86sim says
`no CoreSimulatorBridge` or `cannot connect to …/simhid.sock`. x86sim also refuses to boot while the load average is
over twice the CPU count; `boot` waits up to 5 minutes for that.

When `lock` fails because someone holds it, run `agent-runner run wait-for simulator` instead of polling. The runner
frees a dropped task's lock (`tools/ui-release.sh`).

**The browser view.** `tools/ui-sim.sh serve` serves x86sim's hub on `127.0.0.1:8103` (`simbox native serve start
--foreground`, the same hub as `simbox turbo serve`, which can only start it in the background; the runner keeps a
start command running in the foreground); the Tools page starts it and opens it. It shows the device's screen live, takes clicks and typing, and has its own screenshot and record buttons.
It listens on loopback only, and a browser on this desktop gets in with no token: open the Tools page as
`localhost` here. From another machine, forward the port (`ssh -L 8103:127.0.0.1:8103`). Its Boot and Shutdown buttons on the Tools page take the lock as `USER` for the moment they run. Clicks in the view
take no lock: don't use it while an agent holds the simulator.

## Recording a video

```sh
tools/ui-sim.sh T99 record start demo 60   # ref/sim/videos/demo.mp4, at most 60 s (300 at most)
tools/ui-sim.sh T99 open ifizbox://sources # ... taps, swipes, typing
tools/ui-sim.sh T99 record stop            # finishes the MP4 and prints its path
```

The MP4 is H.264 at the screen's size (1206x2622, 60 fps). x86sim takes NVIDIA's encoder whenever ffmpeg lists it,
which Arch's ffmpeg does with no NVIDIA card; `record start` then puts an ffmpeg shim first on the PATH that hides
it, so libx264 encodes. The network is real, so a recording can show
live sources and real apps; set the status bar first if it should read 9:41 with full bars (the hub's device page,
Simulate). Videos stay in `ref/` (gitignored); trim or scale them with ffmpeg before they go anywhere.

## Setup (once per machine)

Nothing of it lives in the repo, and no Apple file is ever committed. simbox lives in `~/.local/share/simbox/`
(`src/` a clone, `venv/` its Python environment, `home/` its `SIMBOX_HOME`); x86sim keeps runtimes and devices in
`~/.local/share/x86sim/`. `tools/ui-sim.sh` sets `SIMBOX_HOME` itself.

```sh
git clone https://github.com/anshpay/simbox ~/.local/share/simbox/src
python3 -m venv ~/.local/share/simbox/venv
~/.local/share/simbox/venv/bin/pip install -e ~/.local/share/simbox/src
export SIMBOX_HOME=~/.local/share/simbox/home PATH=~/.local/share/simbox/venv/bin:$PATH
simbox engine install --backend x86sim --tag v0.12.9   # pinned; simbox's verified baseline
simbox native setup-xcode --xcode-app /Applications/Xcode.app   # or --xip Xcode.xip, or --pkg (below)
simbox native runtime fetch 24B8117                     # iOS 27.2, about 8 GB from Apple, no Apple ID
simbox native create ifizbox --preset iphone-18-pro --gpu auto
simbox native status                                    # every line OK
```

`setup-xcode` takes Apple's SimulatorHID and CoreSimulatorBridge (touch input and the simulator bridge) out of
Xcode; there is no Xcode on Linux, so take `Xcode.app/Contents/Resources/Packages/XcodeSystemResources.pkg` off a
Mac (`scp mba:/Applications/Xcode.app/Contents/Resources/Packages/XcodeSystemResources.pkg …` then `--pkg`), or an
`Xcode.xip` downloaded with an Apple ID. The device is `ifizbox` (`IFIZBOX_SIM_DEVICE` picks another), the port
8103 (`IFIZBOX_SIM_PORT`).

The AMD GPU shares buffers through `/dev/udmabuf` (your user needs read-write access); `simbox native status` checks
it. A boot needs about 3 GB of free memory.
