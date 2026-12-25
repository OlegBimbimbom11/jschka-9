export function createStatusBadge({ text, variant = "" }) {
  const badge = document.createElement("span");
  badge.className = variant ? `badge badge-${variant}` : "badge";
  badge.textContent = text;
  return badge;
}