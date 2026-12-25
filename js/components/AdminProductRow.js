import { createButton } from "./Button.js";
import { createStatusBadge } from "./StatusBadge.js";

function formatPrice(price) {
  return Number(price).toLocaleString("ru-RU", { maximumFractionDigits: 2 }) + " ₽";
}

function createCell(value, isNumber = false, wrap = false) {
  const td = document.createElement("td");
  if (isNumber) td.className = "num";
  else if (wrap) td.className = "cell-wrap";
  td.textContent = String(value);
  return td;
}

export function createAdminProductRow(good, { onEdit, onToggleArchive, onDelete }) {
  const tr = document.createElement("tr");
  if (good.isArchived) tr.className = "table-row-archived";

  const stateTd = document.createElement("td");
  stateTd.appendChild(
    createStatusBadge({
      text: good.isArchived ? "архив" : "активен",
      variant: good.isArchived ? "archive" : "success",
    })
  );

  const actionsTd = document.createElement("td");
  actionsTd.className = "cell-actions";
  actionsTd.append(
    createButton({ text: "Изменить", variant: "secondary", size: "sm", onClick: () => onEdit(good.id) }),
    createButton({
      text: good.isArchived ? "Восстановить" : "В архив",
      variant: "secondary",
      size: "sm",
      onClick: () => onToggleArchive(good.id, !good.isArchived),
    }),
    createButton({ text: "Удалить", variant: "danger", size: "sm", onClick: () => onDelete(good.id) })
  );

  tr.append(
    createCell(good.id, true),
    createCell(good.name, false, true),
    createCell(good.category, false, true),
    createCell(formatPrice(good.price), true),
    stateTd,
    actionsTd
  );
  return tr;
}