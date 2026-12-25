import { createButton } from "../components/Button.js";
import { createCartItem } from "../components/CartItem.js";
import { createCartSummary } from "../components/CartSummary.js";
import { createEmptyState } from "../components/EmptyState.js";
import { createNotification } from "../components/Notification.js";
import { renderCheckoutSection } from "./CheckoutPage.js";

export function renderCartPage(container, {
  items,
  positions,
  units,
  total,
  isCheckoutOpen,
  showGoLogin,
  cartMsg,
  checkoutMsg,
  defaultRecipient,
  onMinus,
  onPlus,
  onRemove,
  onClear,
  onOpenCheckout,
  onGoLogin,
  onCloseCheckout,
  onSubmitCheckout,
}) {
  container.textContent = "";

  const heading = document.createElement("h2");
  heading.textContent = "Корзина";

  const list = document.createElement("div");
  list.id = "cart-list";
  if (!items.length) {
    list.appendChild(createEmptyState({ text: "Корзина пуста" }));
  } else {
    for (const item of items) {
      list.appendChild(
        createCartItem(item, {
          onMinus,
          onPlus,
          onRemove,
        })
      );
    }
  }

  const cartNotification = createNotification({
    id: "cart-message",
    text: cartMsg.text,
    type: cartMsg.isError ? "error" : "success",
  });

  const summaryNode = createCartSummary(
    { positions, units, total, isEmpty: items.length === 0 },
    { onCheckout: onOpenCheckout, onClear }
  );

  const checkoutNotification = createNotification({
    id: "checkout-message",
    text: checkoutMsg.text,
    type: checkoutMsg.isError ? "error" : "success",
  });

  container.append(heading, list, summaryNode, cartNotification, checkoutNotification);

  if (showGoLogin) {
    const btnLogin = createButton({
      text: "Перейти ко входу",
      variant: "secondary",
      onClick: onGoLogin,
    });
    btnLogin.id = "btn-go-login";
    container.appendChild(btnLogin);
  }

  if (isCheckoutOpen && items.length > 0) {
    const checkoutBlock = renderCheckoutSection({
      items,
      total,
      defaultRecipient,
      onSubmit: onSubmitCheckout,
      onBack: onCloseCheckout,
    });
    container.appendChild(checkoutBlock);
  }
}