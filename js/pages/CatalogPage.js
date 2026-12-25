import { createButton } from "../components/Button.js";
import { createEmptyState } from "../components/EmptyState.js";
import { createNotification } from "../components/Notification.js";
import { createProductCard } from "../components/ProductCard.js";

function formatPrice(price) {
  return Number(price).toLocaleString("ru-RU", { maximumFractionDigits: 2 }) + " ₽";
}

function inlineLabel(text, input, grow = false) {
  const label = document.createElement("label");
  label.className = grow ? "form-inline form-inline-grow" : "form-inline";
  label.append(text, input);
  return label;
}

export function renderCatalogPage(container, {
  categories, currentCategory, priceOrder, searchText, minPrice, maxPrice,
  items, selectedGood, filterMsg, detailsMsg,
  onSelectCategory, onSort, onApplyFilters, onResetFilters, onShowDetails, onAddToCart,
}) {
  container.textContent = "";

  const heading = document.createElement("h2");
  heading.textContent = "Каталог товаров";

  const catGroup = document.createElement("div");
  catGroup.id = "category-buttons";
  catGroup.className = "btn-group";
  catGroup.setAttribute("role", "group");
  catGroup.setAttribute("aria-label", "Категории товаров");
  for (const name of ["Все товары"].concat(categories)) {
    const btn = createButton({ text: name, variant: "secondary", onClick: () => onSelectCategory(name) });
    if (name === currentCategory) btn.classList.add("active");
    catGroup.appendChild(btn);
  }

  const searchInput = document.createElement("input");
  searchInput.id = "search-input";
  searchInput.type = "text";
  searchInput.className = "form-control";
  searchInput.placeholder = "Название товара";
  searchInput.value = searchText;

  const minInput = document.createElement("input");
  minInput.id = "min-price";
  minInput.type = "text";
  minInput.className = "form-control form-control-narrow";
  minInput.setAttribute("inputmode", "decimal");
  minInput.value = minPrice !== null ? String(minPrice) : "";

  const maxInput = document.createElement("input");
  maxInput.id = "max-price";
  maxInput.type = "text";
  maxInput.className = "form-control form-control-narrow";
  maxInput.setAttribute("inputmode", "decimal");
  maxInput.value = maxPrice !== null ? String(maxPrice) : "";

  const filterRow = document.createElement("div");
  filterRow.className = "form-row";
  filterRow.append(
    inlineLabel("Поиск: ", searchInput, true),
    inlineLabel("Цена от: ", minInput),
    inlineLabel("до: ", maxInput)
  );

  const btnApply = createButton({
    text: "Применить",
    variant: "primary",
    onClick: () => onApplyFilters(searchInput.value, minInput.value, maxInput.value),
  });
  btnApply.id = "btn-apply";

  const btnReset = createButton({ text: "Сбросить фильтры", variant: "secondary", onClick: onResetFilters });
  btnReset.id = "btn-reset";

  const filterActions = document.createElement("div");
  filterActions.className = "btn-group";
  filterActions.append(btnApply, btnReset);

  const filterNotification = createNotification({
    id: "filter-message",
    text: filterMsg.text,
    type: filterMsg.isError ? "error" : "success",
  });

  const sortRow = document.createElement("div");
  sortRow.className = "btn-group";
  sortRow.setAttribute("role", "group");
  sortRow.setAttribute("aria-label", "Сортировка по цене");

  const btnAsc = createButton({ text: "По возрастанию", variant: "secondary", onClick: () => onSort("asc") });
  btnAsc.id = "btn-asc";
  if (priceOrder === "asc") btnAsc.classList.add("active");

  const btnDesc = createButton({ text: "По убыванию", variant: "secondary", onClick: () => onSort("desc") });
  btnDesc.id = "btn-desc";
  if (priceOrder === "desc") btnDesc.classList.add("active");

  sortRow.append(btnAsc, btnDesc);

  const counter = document.createElement("p");
  counter.id = "counter";
  counter.className = "catalog-counter";
  counter.textContent = `Найдено: ${items.length}`;

  const grid = document.createElement("div");
  grid.id = "catalog";
  grid.className = "grid grid-catalog";
  if (!items.length) {
    grid.appendChild(createEmptyState({ text: "Товары не найдены" }));
  } else {
    for (const item of items) {
      grid.appendChild(createProductCard(item, { onDetails: onShowDetails, onAdd: onAddToCart }));
    }
  }

  const detailsBlock = document.createElement("section");
  detailsBlock.className = "section-block";

  const detailsTitle = document.createElement("h3");
  detailsTitle.textContent = "Информация о товаре";

  const idInput = document.createElement("input");
  idInput.id = "details-id";
  idInput.type = "text";
  idInput.className = "form-control form-control-xs";
  idInput.setAttribute("inputmode", "numeric");
  if (selectedGood) idInput.value = String(selectedGood.id);

  const btnDetails = createButton({ text: "Подробнее", variant: "secondary", onClick: () => onShowDetails(idInput.value) });
  btnDetails.id = "btn-details";

  const detailsRow = document.createElement("div");
  detailsRow.className = "form-row";
  detailsRow.append(inlineLabel("ID товара: ", idInput), btnDetails);

  const detailsInfo = document.createElement("p");
  detailsInfo.id = "details-info";
  detailsInfo.textContent = selectedGood
    ? `ID ${selectedGood.id} | ${selectedGood.name} | ${selectedGood.category} | ${formatPrice(selectedGood.price)}`
    : "Товар не выбран";

  const btnAdd = createButton({
    text: "Добавить в корзину",
    variant: "primary",
    onClick: () => onAddToCart(selectedGood ? selectedGood.id : null),
  });
  btnAdd.id = "btn-add";

  const detailsNotification = createNotification({
    id: "details-message",
    text: detailsMsg.text,
    type: detailsMsg.isError ? "error" : "success",
  });

  detailsBlock.append(detailsTitle, detailsRow, detailsInfo, btnAdd, detailsNotification);
  container.append(heading, catGroup, filterRow, filterActions, filterNotification, sortRow, counter, grid, detailsBlock);
}