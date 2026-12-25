import { createBankAccountCard } from "../components/BankAccountCard.js";
import { createButton } from "../components/Button.js";
import { createEmptyState } from "../components/EmptyState.js";
import { createFormField } from "../components/FormField.js";
import { createNotification } from "../components/Notification.js";
import { createStatusBadge } from "../components/StatusBadge.js";
import { createTransactionRow } from "../components/TransactionRow.js";
import { ORDER_STATUS } from "../constants.js";
import { TX_LABELS } from "../bank.js";

function formatPrice(price) {
  return Number(price).toLocaleString("ru-RU", { maximumFractionDigits: 2 }) + " ₽";
}

function createOperationForm({ id, inputId, messageId, label, buttonText, messageObj, onSubmit }) {
  const form = document.createElement("form");
  form.id = id;
  form.className = "bank-form";
  form.noValidate = true;

  const field = createFormField({
    id: inputId, label, inputmode: "numeric", autocomplete: "off",
  });
  const btn = createButton({ text: buttonText, variant: "primary", type: "submit" });
  const notification = createNotification({
    id: messageId,
    text: messageObj.text,
    type: messageObj.isError ? "error" : "success",
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    onSubmit(field.input.value);
  });

  form.append(field.container, btn, notification);
  return form;
}

export function renderBankPage(container, {
  isLoggedIn, bankBroken, bank, profile, orders, availableCredit, isOrderPaid,
  topupMsg, borrowMsg, repayMsg, onTopUp, onBorrow, onRepay,
}) {
  container.textContent = "";

  const heading = document.createElement("h2");
  heading.textContent = "Банк";
  container.appendChild(heading);

  const ready = isLoggedIn && !bankBroken && bank && profile && bank.userEmail === profile.email;

  const note = document.createElement("p");
  note.id = "bank-guest-note";
  note.className = "status";
  note.hidden = ready;
  if (!ready) {
    note.classList.add("status-error");
    note.textContent = bankBroken
      ? "Банковские данные повреждены: операции отключены."
      : "Банковские счета недоступны для этого профиля.";
  }
  container.appendChild(note);

  const grid = document.createElement("div");
  grid.className = "grid grid-two";

  const debitForm = createOperationForm({
    id: "topup-form",
    inputId: "topup-amount",
    messageId: "topup-message",
    label: "Сумма пополнения, ₽",
    buttonText: "Пополнить",
    messageObj: topupMsg,
    onSubmit: onTopUp,
  });

  const debitCard = createBankAccountCard({
    id: "debit-box",
    title: "Debit Account",
    balance: { id: "debit-balance", text: ready ? `Баланс: ${formatPrice(bank.debitBalance)}` : "Баланс: —" },
    formNode: debitForm,
  });

  const creditForms = document.createElement("div");
  creditForms.append(
    createOperationForm({
      id: "borrow-form",
      inputId: "borrow-amount",
      messageId: "borrow-message",
      label: "Сумма перевода Credit → Debit, ₽",
      buttonText: "Credit → Debit",
      messageObj: borrowMsg,
      onSubmit: onBorrow,
    }),
    createOperationForm({
      id: "repay-form",
      inputId: "repay-amount",
      messageId: "repay-message",
      label: "Сумма погашения Debit → Credit, ₽",
      buttonText: "Debit → Credit",
      messageObj: repayMsg,
      onSubmit: onRepay,
    })
  );

  const creditCard = createBankAccountCard({
    id: "credit-box",
    title: "Credit Account",
    rowsId: "credit-info",
    rows: ready
      ? [
          ["Кредитный лимит", formatPrice(bank.creditLimit)],
          ["Задолженность", formatPrice(bank.creditDebt)],
          ["Доступный кредит", formatPrice(availableCredit)],
        ]
      : [["Кредитный лимит", "—"], ["Задолженность", "—"], ["Доступный кредит", "—"]],
    formNode: creditForms,
  });

  grid.append(debitCard, creditCard);
  container.appendChild(grid);

  if (!ready) return;

  const ordersBlock = document.createElement("section");
  ordersBlock.className = "section-block";
  const ordersTitle = document.createElement("h3");
  ordersTitle.textContent = "Заказы";
  const badgesWrap = document.createElement("div");
  badgesWrap.id = "bank-orders";
  badgesWrap.className = "badge-list";

  if (!orders.length) {
    badgesWrap.appendChild(createEmptyState({ text: "Заказов пока нет" }));
  } else {
    for (const o of orders) {
      const paid = isOrderPaid(o.id);
      badgesWrap.appendChild(
        createStatusBadge({
          text: `№${o.id} ${paid ? "DEMO_PAID" : ORDER_STATUS}`,
          variant: paid ? "success" : "warning",
        })
      );
    }
  }
  ordersBlock.append(ordersTitle, badgesWrap);

  const historyBlock = document.createElement("section");
  historyBlock.className = "section-block";
  const historyTitle = document.createElement("h3");
  historyTitle.textContent = "История операций";

  const historyWrap = document.createElement("div");
  historyWrap.id = "bank-history";
  historyWrap.className = "table-wrap";
  historyWrap.tabIndex = 0;
  historyWrap.setAttribute("role", "region");
  historyWrap.setAttribute("aria-label", "История операций");

  if (!bank.transactions.length) {
    historyWrap.appendChild(createEmptyState({ text: "Операций пока нет" }));
  } else {
    const table = document.createElement("table");
    table.className = "table";

    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    const cols = [
      { title: "№", num: true },
      { title: "Операция", num: false },
      { title: "Сумма", num: true },
      { title: "Проценты", num: true },
      { title: "Debit после", num: true },
      { title: "Долг после", num: true },
    ];
    for (const col of cols) {
      const th = document.createElement("th");
      if (col.num) th.className = "num";
      th.scope = "col";
      th.textContent = col.title;
      headRow.appendChild(th);
    }
    thead.appendChild(headRow);

    const tbody = document.createElement("tbody");
    for (const tx of bank.transactions.slice().reverse()) {
      tbody.appendChild(
        createTransactionRow({
          id: tx.id,
          label: TX_LABELS[tx.type] || tx.type,
          amount: tx.amount,
          interest: tx.interest,
          debitAfter: tx.debitAfter,
          debtAfter: tx.debtAfter,
        })
      );
    }
    table.append(thead, tbody);
    historyWrap.appendChild(table);
  }

  historyBlock.append(historyTitle, historyWrap);
  container.append(ordersBlock, historyBlock);
}