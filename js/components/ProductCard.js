import { createButton } from "./Button.js";

function formatPrice(price) {
  return Number(price).toLocaleString("ru-RU", { maximumFractionDigits: 2 }) + " ₽";
}

export function createProductCard(item, { onDetails, onAdd }) {
  const card = document.createElement("article");
  card.className = "card product-card";
  card.dataset.id = String(item.id);

  const meta = document.createElement("p");
  meta.className = "card-meta";
  meta.textContent = `ID ${item.id} | ${item.category}`;

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = item.name;

  const price = document.createElement("p");
  price.className = "card-price";
  price.textContent = formatPrice(item.price);

  const actions = document.createElement("div");
  actions.className = "card-actions";
  actions.append(
    createButton({
      text: "Подробнее",
      variant: "secondary",
      size: "sm",
      onClick: () => onDetails(item.id),
    }),
    createButton({
      text: "В корзину",
      variant: "primary",
      size: "sm",
      disabled: Boolean(item.isArchived),
      onClick: () => onAdd(item.id),
    })
  );

  card.append(meta, title, price, actions);
  return card;
}