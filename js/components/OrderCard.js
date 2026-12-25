import { createStatusBadge } from "./StatusBadge.js";

function formatPrice(price) {
  return Number(price).toLocaleString("ru-RU", { maximumFractionDigits: 2 }) + " ₽";
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString("ru-RU");
}

export function createOrderCard({ order, badges = [], extraMeta = "", footerNode = null }) {
  const card = document.createElement("article");
  card.className = "card order-card";
  card.dataset.id = String(order.id);

  const head = document.createElement("div");
  head.className = "order-head";

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = `Заказ №${order.id}`;

  const badgeList = document.createElement("div");
  badgeList.className = "badge-list";
  for (const b of badges) {
    badgeList.appendChild(createStatusBadge({ text: b.text, variant: b.variant }));
  }
  head.append(title, badgeList);

  const dateMeta = document.createElement("p");
  dateMeta.className = "card-meta";
  dateMeta.textContent = `Дата: ${formatDate(order.createdAt)}`;

  card.append(head, dateMeta);

  if (extraMeta) {
    const extra = document.createElement("p");
    extra.className = "card-meta";
    extra.textContent = extraMeta;
    card.appendChild(extra);
  }

  const list = document.createElement("ul");
  list.className = "order-items";
  for (const item of order.items) {
    const li = document.createElement("li");
    li.textContent = `${item.name} × ${item.quantity} по ${formatPrice(item.price)}`;
    list.appendChild(li);
  }

  const totalLine = document.createElement("p");
  totalLine.className = "order-line text-bold";
  totalLine.textContent = `Итого: ${formatPrice(order.total)}`;

  const payLine = document.createElement("p");
  payLine.className = "order-line";
  payLine.textContent = `Оплата: ${order.paymentMethod}`;

  card.append(list, totalLine, payLine);
  if (footerNode) {
    card.appendChild(footerNode);
  }
  return card;
}