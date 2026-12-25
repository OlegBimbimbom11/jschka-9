import { createButton } from "./Button.js";

const NAV_ITEMS = [
  { key: "catalog", label: "Каталог", auth: false, admin: false },
  { key: "cart", label: "Корзина", auth: false, admin: false },
  { key: "account", label: "Личный кабинет", auth: false, admin: false },
  { key: "bank", label: "Банк", auth: true, admin: false },
  { key: "history", label: "История заказов", auth: true, admin: false },
  { key: "adminProducts", label: "Товары", auth: true, admin: true },
  { key: "adminCategories", label: "Категории", auth: true, admin: true },
  { key: "adminOrders", label: "Заказы", auth: true, admin: true },
  { key: "adminAnalytics", label: "Аналитика", auth: true, admin: true },
];

export function createNavigation({ activeSection, cartUnits, userName, isLoggedIn, isAdmin, onNavigate }) {
  const nav = document.createElement("nav");
  nav.className = "nav";
  nav.setAttribute("aria-label", "Разделы магазина");

  for (const item of NAV_ITEMS) {
    if (item.auth && !isLoggedIn) continue;
    if (item.admin && !isAdmin) continue;

    const text = item.key === "cart" ? `Корзина (${cartUnits})` : item.label;
    const btn = createButton({ text, variant: "secondary", onClick: () => onNavigate(item.key) });
    btn.classList.add("nav-link");
    btn.dataset.navKey = item.key;
    if (activeSection === item.key) {
      btn.classList.add("active");
      btn.setAttribute("aria-current", "page");
    }
    nav.appendChild(btn);
  }

  const statusBadge = document.createElement("span");
  statusBadge.id = "nav-user-status";
  statusBadge.className = "nav-status";
  statusBadge.textContent = isLoggedIn && userName ? `Пользователь: ${userName}` : "Гость";
  nav.appendChild(statusBadge);

  return nav;
}