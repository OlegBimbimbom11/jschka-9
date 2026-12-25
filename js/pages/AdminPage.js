import { createAdminProductRow } from "../components/AdminProductRow.js";
import { createButton } from "../components/Button.js";
import { createEmptyState } from "../components/EmptyState.js";
import { createFormField } from "../components/FormField.js";
import { createNotification } from "../components/Notification.js";
import { createOrderCard } from "../components/OrderCard.js";
import { FULFILLMENT_STAGES, ORDER_STATUS } from "../constants.js";
import { STAGE_LABELS } from "../admin.js";

export function renderAdminProductsPage(container, {
  goods,
  categories,
  counts,
  editingProduct,
  productsMsg,
  onEdit,
  onToggleArchive,
  onDelete,
  onSaveProduct,
  onResetProductForm,
}) {
  container.textContent = "";

  const heading = document.createElement("h2");
  heading.textContent = "Администратор: товары";

  const countLabel = document.createElement("p");
  countLabel.id = "admin-products-count";
  countLabel.textContent = `Активных: ${counts.active} | Архивных: ${counts.archived}`;

  const tableWrap = document.createElement("div");
  tableWrap.className = "table-wrap";
  tableWrap.tabIndex = 0;
  tableWrap.setAttribute("role", "region");
  tableWrap.setAttribute("aria-label", "Таблица товаров");

  const tableHost = document.createElement("div");
  tableHost.id = "admin-products-table";

  const table = document.createElement("table");
  table.className = "table";

  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  for (const [title, isNum] of [
    ["ID", true],
    ["Название", false],
    ["Категория", false],
    ["Цена", true],
    ["Состояние", false],
    ["Действия", false],
  ]) {
    const th = document.createElement("th");
    if (isNum) th.className = "num";
    th.scope = "col";
    th.textContent = title;
    headRow.appendChild(th);
  }
  thead.appendChild(headRow);

  const tbody = document.createElement("tbody");
  for (const good of goods) {
    tbody.appendChild(createAdminProductRow(good, { onEdit, onToggleArchive, onDelete }));
  }
  table.append(thead, tbody);
  tableHost.appendChild(table);
  tableWrap.appendChild(tableHost);

  const notification = createNotification({
    id: "admin-products-message",
    text: productsMsg.text,
    type: productsMsg.isError ? "error" : "success",
  });

  const form = document.createElement("form");
  form.id = "product-form";
  form.className = "section-block";
  form.noValidate = true;

  const formTitle = document.createElement("h3");
  formTitle.textContent = "Добавить или изменить товар";

  const idField = createFormField({
    id: "product-id",
    label: "ID товара для изменения (пусто — новый товар)",
    value: editingProduct ? String(editingProduct.id) : "",
    inputmode: "numeric",
    autocomplete: "off",
  });

  const nameField = createFormField({
    id: "product-name",
    label: "Название",
    value: editingProduct ? editingProduct.name : "",
    autocomplete: "off",
  });

  const catWrap = document.createElement("div");
  catWrap.className = "form-field";
  const catLabel = document.createElement("label");
  catLabel.htmlFor = "product-category";
  catLabel.textContent = "Категория";
  const catSelect = document.createElement("select");
  catSelect.id = "product-category";
  catSelect.className = "form-control";
  for (const cat of categories) {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    if (editingProduct && editingProduct.category === cat) opt.selected = true;
    catSelect.appendChild(opt);
  }
  catWrap.append(catLabel, catSelect);

  const priceField = createFormField({
    id: "product-price",
    label: "Цена, ₽",
    value: editingProduct ? String(editingProduct.price) : "",
    inputmode: "numeric",
    autocomplete: "off",
  });

  const btnReset = createButton({ text: "Очистить форму", variant: "secondary", onClick: onResetProductForm });
  btnReset.id = "btn-product-reset";

  const actions = document.createElement("div");
  actions.className = "btn-group";
  actions.append(createButton({ text: "Сохранить", variant: "primary", type: "submit" }), btnReset);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    onSaveProduct({
      idText: idField.input.value.trim(),
      name: nameField.input.value,
      category: catSelect.value,
      priceText: priceField.input.value,
    });
  });

  form.append(formTitle, idField.container, nameField.container, catWrap, priceField.container, actions);
  container.append(heading, countLabel, tableWrap, notification, form);
}

export function renderAdminCategoriesPage(container, {
  categories,
  editingCategory,
  categoriesMsg,
  countFn,
  onStartRename,
  onCancelRename,
  onDeleteCategory,
  onSaveCategory,
}) {
  container.textContent = "";

  const heading = document.createElement("h2");
  heading.textContent = "Администратор: категории";

  const list = document.createElement("div");
  list.id = "admin-categories-list";
  for (const name of categories) {
    const row = document.createElement("div");
    row.className = "category-row";

    const label = document.createElement("span");
    label.className = "category-name";
    label.textContent = `${name} — товаров: ${countFn(name)}`;

    row.append(
      label,
      createButton({ text: "Переименовать", variant: "secondary", size: "sm", onClick: () => onStartRename(name) }),
      createButton({ text: "Удалить", variant: "danger", size: "sm", onClick: () => onDeleteCategory(name) })
    );
    list.appendChild(row);
  }

  const notification = createNotification({
    id: "admin-categories-message",
    text: categoriesMsg.text,
    type: categoriesMsg.isError ? "error" : "success",
  });

  const form = document.createElement("form");
  form.id = "category-form";
  form.className = "section-block";
  form.noValidate = true;

  const formTitle = document.createElement("h3");
  formTitle.id = "category-form-title";
  formTitle.textContent = editingCategory ? `Переименовать категорию «${editingCategory}»` : "Добавить категорию";

  const nameField = createFormField({
    id: "category-name",
    label: "Название категории",
    value: editingCategory || "",
    autocomplete: "off",
  });

  const btnSave = createButton({
    text: editingCategory ? "Переименовать" : "Добавить",
    variant: "primary",
    type: "submit",
  });
  btnSave.id = "btn-category-save";

  const actions = document.createElement("div");
  actions.className = "btn-group";
  actions.append(btnSave);
  if (editingCategory) {
    const btnCancel = createButton({ text: "Отмена", variant: "secondary", onClick: onCancelRename });
    btnCancel.id = "btn-category-cancel";
    actions.append(btnCancel);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    onSaveCategory(nameField.input.value);
  });

  form.append(formTitle, nameField.container, actions);
  container.append(heading, list, notification, form);
}

export function renderAdminOrdersPage(container, {
  orders,
  paidFilter,
  stageFilter,
  ordersMsg,
  isBroken,
  isOrderPaid,
  getFulfillment,
  onFilterChange,
  onChangeStage,
}) {
  container.textContent = "";

  const heading = document.createElement("h2");
  heading.textContent = "Администратор: заказы";

  const filterRow = document.createElement("div");
  filterRow.className = "form-row";

  const paidLabel = document.createElement("label");
  paidLabel.className = "form-inline";
  paidLabel.textContent = "Оплата: ";
  const paidSelect = document.createElement("select");
  paidSelect.id = "order-paid-filter";
  paidSelect.className = "form-control";
  for (const [val, text] of [["all", "Все"], ["paid", "Оплаченные"], ["unpaid", "Неоплаченные"]]) {
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = text;
    if (val === paidFilter) opt.selected = true;
    paidSelect.appendChild(opt);
  }
  paidLabel.appendChild(paidSelect);

  const stageLabel = document.createElement("label");
  stageLabel.className = "form-inline";
  stageLabel.textContent = "Стадия: ";
  const stageSelect = document.createElement("select");
  stageSelect.id = "order-stage-filter";
  stageSelect.className = "form-control";
  for (const val of ["all"].concat(FULFILLMENT_STAGES)) {
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = val === "all" ? "Все стадии" : val;
    if (val === stageFilter) opt.selected = true;
    stageSelect.appendChild(opt);
  }
  stageLabel.appendChild(stageSelect);

  paidSelect.addEventListener("change", () => onFilterChange(paidSelect.value, stageSelect.value));
  stageSelect.addEventListener("change", () => onFilterChange(paidSelect.value, stageSelect.value));

  filterRow.append(paidLabel, stageLabel);

  const notification = createNotification({
    id: "admin-orders-message",
    text: ordersMsg.text,
    type: ordersMsg.isError ? "error" : "success",
  });

  const list = document.createElement("div");
  list.id = "admin-orders-list";

  if (!isBroken) {
    if (!orders.length) {
      list.appendChild(createEmptyState({ text: "Заказов не найдено" }));
    } else {
      for (const order of orders) {
        const paid = isOrderPaid(order.id);
        const stage = getFulfillment(order.id);

        const controls = document.createElement("div");
        controls.className = "stage-row";

        const sel = document.createElement("select");
        sel.className = "form-control";
        sel.id = `order-stage-${order.id}`;
        sel.setAttribute("aria-label", `Стадия заказа №${order.id}`);
        for (const st of FULFILLMENT_STAGES) {
          const opt = document.createElement("option");
          opt.value = st;
          opt.textContent = st;
          if (st === stage) opt.selected = true;
          sel.appendChild(opt);
        }

        const btnStage = createButton({
          text: "Сменить стадию",
          variant: "secondary",
          size: "sm",
          onClick: () => onChangeStage(order.id, sel.value),
        });

        controls.append(sel, btnStage);

        list.appendChild(
          createOrderCard({
            order,
            badges: [
              { text: paid ? "DEMO_PAID" : ORDER_STATUS, variant: paid ? "success" : "warning" },
              { text: `${stage} (${STAGE_LABELS[stage]})`, variant: stage === "COMPLETED" ? "success" : "" },
            ],
            extraMeta: `Покупатель: ${order.userEmail}`,
            footerNode: controls,
          })
        );
      }
    }
  }

  container.append(heading, filterRow, notification, list);
}