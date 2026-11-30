# B527 reinstall current IPA on the 15 Pro

- Built `native/build.sh ipa` from main (a3f63493): 1.0.9 (6648), `build/iFizBox.ipa` 32M
  (SWIFT_TOOLCHAIN/IOS_SDK from ~/.local/share).
- The first lock try failed (held by another task), so the run waited with `agent-runner wait-for iphone15`.
- `tools/ui-15.sh B527 install native/build/iFizBox.ipa` installed it over the experiment build.
- Check: pushed the IPA as `Probe.ipa` into iFizBox's Documents (afcclient), opened Files > On My iPhone > iFizBox,
  tapped it. iFizBox opened on the app Details page for 1.0.9 (Sign Now, Sign Options). Shot:
  `ref/15/screens/files5.png`. Probe.ipa removed afterwards; lock released.

**Not verified**

- The Choose alert did not show: the IPA was iFizBox's own, so the Details page came straight up. The point
  (Files hands the .ipa to iFizBox, no Quick Look) is shown.
