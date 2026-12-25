import { createButton } from "../components/Button.js";
import { createEmptyState } from "../components/EmptyState.js";
import { createNotification } from "../components/Notification.js";
import { createOrderCard } from "../components/OrderCard.js";
import { ORDER_STATUS } from "../constants.js";

export function renderOrdersPage(container, { orders, bankBroken, isOrderPaid, historyMsg, onPay }) {
  container.textContent = "";

  const heading = document.createElement("h2");
  heading.textContent = "История заказов";

  const notification = createNotification({
    id: "history-message",
    text: historyMsg.text,
    type: historyMsg.isError ? "error" : "success",
  });

  const list = document.createElement("div");
  list.id = "history-list";

  if (!orders.length) {
    list.appendChild(createEmptyState({ text: "Заказов пока нет" }));
  } else {
    for (const order of orders) {
      const paid = isOrderPaid(order.id);
      const statusText = bankBroken ? "статус оплаты неизвестен" : paid ? "DEMO_PAID" : ORDER_STATUS;
      const statusVariant = paid && !bankBroken ? "success" : "warning";

      let footerNode = null;
      if (!bankBroken && !paid) {
        footerNode = document.createElement("div");
        footerNode.className = "card-actions";
        footerNode.appendChild(
          createButton({
            text: "Оплатить",
            variant: "primary",
            size: "sm",
            onClick: () => onPay(order.id),
          })
        );
      }

      list.appendChild(
        createOrderCard({
          order,
          badges: [{ text: statusText, variant: statusVariant }],
          footerNode,
        })
      );
    }
  }

  container.append(heading, notification, list);
}