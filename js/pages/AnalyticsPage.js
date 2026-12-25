import { createEmptyState } from "../components/EmptyState.js";
import { createMetricCard } from "../components/MetricCard.js";
import { createNotification } from "../components/Notification.js";

function formatPrice(price) {
  return Number(price).toLocaleString("ru-RU", { maximumFractionDigits: 2 }) + " ₽";
}

export function renderAnalyticsPage(container, { isBroken, analyticsMsg, stats, top }) {
  container.textContent = "";

  const heading = document.createElement("h2");
  heading.textContent = "Администратор: аналитика";
  container.appendChild(heading);

  const notification = createNotification({
    id: "analytics-message",
    text: analyticsMsg.text,
    type: analyticsMsg.isError ? "error" : "success",
  });
  container.appendChild(notification);

  if (isBroken || !stats) {
    return;
  }

  const grid = document.createElement("div");
  grid.id = "analytics-summary";
  grid.className = "grid grid-stats";

  const metrics = [
    { label: "Активные товары", value: stats.active },
    { label: "Архивные товары", value: stats.archived },
    { label: "Всего заказов", value: stats.total },
    { label: "Оплаченных заказов", value: stats.paid },
    { label: "Неоплаченных заказов", value: stats.unpaid },
    { label: "Сумма продаж", value: formatPrice(stats.sales) },
    { label: "Средний чек", value: formatPrice(stats.average) },
    { label: "Продано единиц", value: stats.units },
  ];

  for (const m of metrics) {
    grid.appendChild(createMetricCard(m));
  }

  const topBlock = document.createElement("section");
  topBlock.className = "section-block";
  const topTitle = document.createElement("h3");
  topTitle.textContent = "Популярные товары";

  const topWrap = document.createElement("div");
  topWrap.id = "analytics-top";

  if (!top.length) {
    topWrap.appendChild(createEmptyState({ text: "Продаж пока нет" }));
  } else {
    const list = document.createElement("ol");
    list.className = "rank-list";
    for (const r of top) {
      const li = document.createElement("li");
      li.textContent = `ID ${r.productId} | ${r.name} | ${r.quantity} шт.`;
      list.appendChild(li);
    }
    topWrap.appendChild(list);
  }

  topBlock.append(topTitle, topWrap);
  container.append(grid, topBlock);
}