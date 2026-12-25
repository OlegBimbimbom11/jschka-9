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

export function createTransactionRow({ id, label, amount, interest, debitAfter, debtAfter }) {
  const tr = document.createElement("tr");
  tr.append(
    createCell(id, true),
    createCell(label, false, true),
    createCell(formatPrice(amount), true),
    createCell(formatPrice(interest), true),
    createCell(formatPrice(debitAfter), true),
    createCell(formatPrice(debtAfter), true)
  );
  return tr;
}