export function createEmptyState({ text }) {
  const p = document.createElement("p");
  p.className = "empty-state";
  p.textContent = text;
  return p;
}