import { createButton } from "./Button.js";
import { createStatusBadge } from "./StatusBadge.js";

function formatPrice(price) {
  return Number(price).toLocaleString("ru-RU", { maximumFractionDigits: 2 }) + " ₽";
}

export function createCartItem(item, { onMinus, onPlus, onRemove }) {
  const row = document.createElement("div");
  row.className = item.isArchived ? "line-item line-item-archived" : "line-item";
  row.dataset.id = String(item.id);

  const main = document.createElement("div");
  main.className = "line-item-main";

  const title = document.createElement("div");
  title.className = "line-item-title";
  title.textContent = item.name;

  const meta = document.createElement("div");
  meta.className = "line-item-meta";
  meta.textContent = `ID ${item.id} | ${formatPrice(item.price)} × ${item.quantity}`;

  main.append(title, meta);
  if (item.isArchived) {
    main.appendChild(createStatusBadge({ text: "недоступен (архив)", variant: "archive" }));
  }

  const cost = document.createElement("strong");
  cost.className = "line-item-cost";
  cost.textContent = formatPrice(item.cost);

  const side = document.createElement("div");
  side.className = "line-item-side";
  side.append(
    cost,
    createButton({ text: "−", variant: "secondary", size: "sm", onClick: () => onMinus(item.id) }),
    createButton({ text: "+", variant: "secondary", size: "sm", onClick: () => onPlus(item.id) }),
    createButton({ text: "Удалить", variant: "danger", size: "sm", onClick: () => onRemove(item.id) })
  );

  row.append(main, side);
  return row;
}