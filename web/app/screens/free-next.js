// F481: the Free Apple ID page's Ready view as a Next Step list (concept K15, option A). Done steps are one tick row each,
// only the next step is open (with its one button), later steps wait below, and the technical rows (Team, Certificate
// Until, App ID, Profile Until, App IDs, Refresh Profile, Forget) sit under Details.
//
//   nextSteps({ native, installed })   pure: [{ id, title, state: "done" | "current" | "later" }] in order. Sign in and the
//                                      certificate are done by the time Ready shows; the computer install (website only)
//                                      is the current step until an app on this route installed fine (freeInstalled);
//                                      then Developer Mode and Trust, shown as waiting until the install is made.
//   nextStepsGroups({ steps, body, onDevMode, details, onDetails })
//                                      the groups to draw: ticks, the current step (+ `body`, its own button groups),
//                                      the waiting steps (each opens the Developer Mode and Trust page), Details
import { grouped as domGroup } from "../nav/ui.js";

export const DONE_STEPS = [
  { id: "signin", title: "Signed in" },
  { id: "certificate", title: "Certificate and profile" },
];
export const COMPUTER_STEP = { id: "computer", title: "Install on a computer" };
export const DEV_STEPS = [
  { id: "devmode", title: "Turn on Developer Mode" },
  { id: "trust", title: "Trust the developer" },
];
export const NEXT_HEADER = "Free Apple ID";
export const NEXT_FOOTER_DEV = "Opens a few steps in Settings on the iPhone, once.";

export function nextSteps({ native = false, installed = false } = {}) {
  const list = [...DONE_STEPS.map((s) => ({ ...s, state: "done" }))];
  const rest = native ? DEV_STEPS : [COMPUTER_STEP, ...DEV_STEPS];
  let current = false;
  for (const s of rest) {
    // an app that installed fine means the computer install, Developer Mode and Trust are all behind the person
    if (installed) { list.push({ ...s, state: "done" }); continue; }
    const first = !current;
    current = true;
    list.push({ ...s, state: first ? "current" : "later" });
  }
  return list.map((s, i) => ({ ...s, n: i + 1 }));
}

const label = (s) => `${s.n}. ${s.title}`;

export function nextStepsGroups({ steps, body = [], onDevMode = () => {}, details = false, onDetails = () => {}, make = domGroup }) {
  const grouped = (specs) => make(specs); // `make` is the DOM builder; tests pass an identity
  const out = [];
  const done = steps.filter((s) => s.state === "done");
  const current = steps.find((s) => s.state === "current");
  const later = steps.filter((s) => s.state === "later");
  if (done.length) out.push(grouped([{ header: NEXT_HEADER, rows: done.map((s) => ({ label: `✓ ${s.title}`, cls: "free-done" })) }]));
  if (current) {
    const dev = current.id === "devmode";
    out.push(grouped([{ header: "Next Step", rows: [{ label: label(current), cls: "free-next-current",
      ...(dev ? { onClick: onDevMode, chevron: true } : {}) }], footer: dev ? NEXT_FOOTER_DEV : null }]));
    out.push(...body); // the app's body is only a failed import's Use for Signing: it must stay reachable
  }
  if (later.length) {
    out.push(grouped([{ rows: later.map((s) => ({ label: label(s), cls: "free-later", onClick: onDevMode, chevron: true })) }]));
  }
  out.push(grouped([{ rows: [{ label: "Details", onClick: onDetails, chevron: !details, detail: details ? "Hide" : null }] }]));
  return out;
}
