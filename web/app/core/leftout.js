// F509: the extensions the signer left out of an app because the App Store still encrypts them (the app itself is
// decrypted). The signer replies each as "PlugIns/X.appex|<extension point>"; the row says what the user loses.

const KINDS = [
  [/widgetkit|widget/i, "widgets"],
  [/usernotifications\.(content|service)|notification/i, "rich notifications"],
  [/share/i, "sharing"],
  [/intents/i, "Siri and Shortcuts"],
  [/keyboard/i, "keyboards"],
  [/message/i, "Messages"],
  [/watchkit/i, "the Watch app"],
  [/livenotification|activity/i, "live activities"],
];

// "widgets and rich notifications" for the points given (each kind once; "other extensions" for the unknown).
export function leftOutKinds(entries) {
  const out = [];
  let other = false;
  for (const e of entries || []) {
    const point = String(e).split("|").slice(1).join("|");
    const hit = KINDS.find(([re]) => re.test(point));
    if (!hit) other = true;
    else if (!out.includes(hit[1])) out.push(hit[1]);
  }
  if (other) out.push("other extensions");
  return out.length < 2 ? out.join("") : `${out.slice(0, -1).join(", ")} and ${out[out.length - 1]}`;
}

// "Installed without 5 extensions: widgets and rich notifications" (the row's done line), or null when none.
export function leftOutLine(verb, entries) {
  const n = (entries || []).length;
  if (!n) return null;
  const kinds = leftOutKinds(entries);
  return `${verb} without ${n} ${n === 1 ? "extension" : "extensions"}${kinds ? `: ${kinds}` : ""}`;
}
