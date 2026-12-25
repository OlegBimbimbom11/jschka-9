import { createButton } from "./Button.js";

function formatPrice(price) {
  return Number(price).toLocaleString("ru-RU", { maximumFractionDigits: 2 }) + " ₽";
}

export function createCartSummary({ positions, units, total, isEmpty }, { onCheckout, onClear }) {
  const wrap = document.createElement("div");

  const summary = document.createElement("p");
  summary.id = "cart-summary";
  summary.className = "cart-summary";
  summary.textContent = `Позиций: ${positions} | Единиц: ${units} | ИТОГО: ${formatPrice(total)}`;

  const actions = document.createElement("div");
  actions.className = "btn-group";
  actions.append(
    createButton({ text: "Оформить заказ", variant: "primary", disabled: isEmpty, onClick: onCheckout }),
    createButton({ text: "Очистить корзину", variant: "danger", disabled: isEmpty, onClick: onClear })
  );

  wrap.append(summary, actions);
  return wrap;
}