import { createButton } from "../components/Button.js";
import { createFormField } from "../components/FormField.js";

function formatPrice(price) {
  return Number(price).toLocaleString("ru-RU", { maximumFractionDigits: 2 }) + " ₽";
}

export function renderCheckoutSection({ items, total, defaultRecipient, onSubmit, onBack }) {
  const form = document.createElement("form");
  form.id = "checkout-form";
  form.className = "section-block";
  form.noValidate = true;

  const heading = document.createElement("h3");
  heading.textContent = "Оформление заказа";

  const itemsList = document.createElement("div");
  itemsList.id = "checkout-items";
  for (const item of items) {
    const row = document.createElement("div");
    row.className = "line-item";

    const title = document.createElement("div");
    title.className = "line-item-title";
    title.textContent = `${item.name} × ${item.quantity}`;

    const cost = document.createElement("strong");
    cost.className = "line-item-cost";
    cost.textContent = formatPrice(item.cost);

    row.append(title, cost);
    itemsList.appendChild(row);
  }

  const totalEl = document.createElement("p");
  totalEl.id = "checkout-total";
  totalEl.className = "checkout-total";
  totalEl.textContent = `Предварительный итог: ${formatPrice(total)}`;

  const recipientField = createFormField({
    id: "recipient-name",
    label: "Имя получателя",
    value: defaultRecipient || "",
    autocomplete: "off",
  });

  const addressField = createFormField({
    id: "delivery-address",
    label: "Адрес доставки",
    placeholder: "Тестовая, 67",
    autocomplete: "off",
  });

  const fieldset = document.createElement("fieldset");
  fieldset.className = "form-field";
  const legend = document.createElement("legend");
  legend.textContent = "Способ оплаты";
  const radioBox = document.createElement("div");
  for (const method of ["Debit", "Credit"]) {
    const label = document.createElement("label");
    label.className = "radio-option";
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "payment";
    radio.value = method;
    label.append(radio, ` ${method}`);
    radioBox.appendChild(label);
  }
  fieldset.append(legend, radioBox);

  const actions = document.createElement("div");
  actions.className = "btn-group";
  const btnBack = createButton({ text: "Назад в корзину", variant: "secondary", onClick: onBack });
  btnBack.id = "btn-back";
  actions.append(createButton({ text: "Подтвердить заказ", variant: "primary", type: "submit" }), btnBack);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const checked = form.querySelector('input[name="payment"]:checked');
    onSubmit({
      recipient: recipientField.input.value,
      address: addressField.input.value,
      paymentMethod: checked ? checked.value : null,
    });
  });

  form.append(heading, itemsList, totalEl, recipientField.container, addressField.container, fieldset, actions);
  return form;
}