// F478: Refresh (Sources, Changes) and Reload (Home) turn into Cancel while a source refresh runs under the reload
// bar, in the same place, in the blue bar button (.bar-button.done); a tap stops the run exactly like the bar's
// Cancel. screens/sources.js startRun announces the run (setRunCancel); every bound button follows it, whoever
// started the refresh (launch, another tab's button).

const EVENT = "ifizbox:run";

// The function that cancels the run now under the reload bar, or null.
export const runCancel = () => globalThis.ifizboxRunCancel ?? null;

export function setRunCancel(fn) {
  globalThis.ifizboxRunCancel = fn ?? null;
  globalThis.dispatchEvent?.(new Event(EVENT));
}

// Clears the announcement only when `fn` is still the one announced (a newer run may have replaced it).
export function clearRunCancel(fn) {
  if (globalThis.ifizboxRunCancel === fn) setRunCancel(null);
}

// Makes `button` follow the run. -> a function that stops following.
export function bindRunCancel(button, { label = button?.textContent } = {}) {
  if (!button) return () => {};
  const find = () => runCancel();
  const apply = () => {
    const on = Boolean(find());
    const showing = button.classList.contains("done");
    if (on === showing) return;
    if (on) {
      button.textContent = "Cancel";
      button.classList.add("done");
      button.setAttribute?.("aria-label", "Cancel");
    } else {
      button.textContent = label;
      button.classList.remove("done");
      button.removeAttribute?.("aria-label");
    }
  };
  const click = (e) => {
    const cancel = find();
    if (!cancel || !button.classList.contains("done")) return;
    e.stopImmediatePropagation?.();
    e.preventDefault?.();
    cancel();
  };
  const onRun = () => {
    if (button.isConnected === false) { stop(); return; }
    apply();
  };
  const stop = () => {
    globalThis.removeEventListener?.(EVENT, onRun);
    button.removeEventListener?.("click", click);
  };
  globalThis.addEventListener?.(EVENT, onRun);
  button.addEventListener?.("click", click); // registered before the screen's onClick (app.js button()), so it runs first
  apply();
  return stop;
}
