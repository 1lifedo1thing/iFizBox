// B586: a download the server refused (HTTP 401/403/429) says what a person can do, not a bare status code.
// The shell's text is "the server answered 403" (SignBridge.swift Download); the match is on that text.
export const DENIED_RE = /\bserver answered (401|403|429)\b/i;

export function deniedStatus(text) {
  const m = DENIED_RE.exec(String(text ?? ""));
  return m ? Number(m[1]) : 0;
}

// The sentence for the alert: `app` is the app's name (or "the app").
export function deniedText(status, app = "the app") {
  if (status === 429) return `The server is limiting downloads right now, so ${app} didn't download (HTTP 429). Wait a few minutes and tap Retry.`;
  if (status === 401) return `The server wants a login for ${app}'s IPA (HTTP 401), so it can't be downloaded here. Ask the app's source for a public link.`;
  return `The server refused to send ${app}'s IPA (HTTP 403). Its download link may have expired or the host may be limiting downloads. Wait a few minutes and tap Retry, or refresh the source and install again.`;
}
