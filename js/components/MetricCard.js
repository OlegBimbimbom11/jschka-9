export function createMetricCard({ label, value }) {
  const card = document.createElement("div");
  card.className = "card";

  const labelEl = document.createElement("p");
  labelEl.className = "stat-label";
  labelEl.textContent = label;

  const valueEl = document.createElement("p");
  valueEl.className = "stat-value";
  valueEl.textContent = String(value);

  card.append(labelEl, valueEl);
  return card;
}