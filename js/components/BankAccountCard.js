export function createBankAccountCard({ id = "", title, balance = null, rows = [], rowsId = "", formNode = null }) {
  const card = document.createElement("section");
  card.className = "card";
  if (id) card.id = id;

  const heading = document.createElement("h3");
  heading.textContent = title;
  card.appendChild(heading);

  if (balance) {
    const p = document.createElement("p");
    p.className = "bank-balance";
    if (balance.id) p.id = balance.id;
    p.textContent = balance.text;
    card.appendChild(p);
  }

  if (rows.length) {
    const box = document.createElement("div");
    if (rowsId) box.id = rowsId;
    for (const [label, value] of rows) {
      const row = document.createElement("div");
      row.className = "stat-row";

      const labelEl = document.createElement("span");
      labelEl.className = "stat-label";
      labelEl.textContent = label;

      const valueEl = document.createElement("span");
      valueEl.className = "stat-value";
      valueEl.textContent = value;

      row.append(labelEl, valueEl);
      box.appendChild(row);
    }
    card.appendChild(box);
  }

  if (formNode) card.appendChild(formNode);
  return card;
}