(() => { window.__kinds = [];
  const rowOf = (n) => n.closest?.(".pkg-row")?.dataset.id ?? "?";
  const note = (n, why) => window.__kinds.push(`${rowOf(n)}:${why}:${n.dataset.kind || "(empty)"}`);
  new MutationObserver((ms) => { for (const m of ms) {
    if (m.type === "attributes") note(m.target, "kind");
    else for (const n of m.addedNodes) if (n.classList?.contains("row-swipe")) note(n, "created");
  } }).observe(document.body, { attributes: true, attributeFilter: ["data-kind"], childList: true, subtree: true });
  return "recording"; })()
