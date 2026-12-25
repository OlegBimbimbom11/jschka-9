import { createHeader } from "./components/Header.js";
import { createFooter } from "./components/Footer.js";
import { updateNotification } from "./components/Notification.js";
import { captureUiState, restoreUiState } from "./ui-state.js";
import { renderCatalogPage } from "./pages/CatalogPage.js";
import { renderCartPage } from "./pages/CartPage.js";
import { renderAccountPage } from "./pages/AccountPage.js";
import { renderOrdersPage } from "./pages/OrdersPage.js";
import { renderBankPage } from "./pages/BankPage.js";
import {
  renderAdminCategoriesPage,
  renderAdminOrdersPage,
  renderAdminProductsPage,
} from "./pages/AdminPage.js";
import { renderAnalyticsPage } from "./pages/AnalyticsPage.js";

const headerRoot = document.querySelector("#app-header");
const mainRoot = document.querySelector("#app-main");
const footerRoot = document.querySelector("#app-footer");
const storageMessageEl = document.querySelector("#storage-message");

let footerMounted = false;

export function setStorageWarning(text) {
  updateNotification(storageMessageEl, text, Boolean(text));
}

//Оболочка собирается первой, поэтому снимок ввода и фокуса делается здесь
export function renderAppShell({
  activeSection,
  cartUnits,
  userName,
  isLoggedIn,
  isAdmin,
  onNavigate,
}) {
  captureUiState(activeSection, mainRoot);

  if (headerRoot) {
    headerRoot.replaceChildren(
      createHeader({
        version: "v9.0",
        activeSection,
        cartUnits,
        userName,
        isLoggedIn,
        isAdmin,
        onNavigate,
      })
    );
  }

  if (footerRoot && !footerMounted) {
    footerRoot.replaceChildren(createFooter());
    footerMounted = true;
  }
}

export function renderActivePage(section, props) {
  if (!mainRoot) return;

  switch (section) {
    case "catalog":
      renderCatalogPage(mainRoot, props);
      break;
    case "cart":
      renderCartPage(mainRoot, props);
      break;
    case "account":
      renderAccountPage(mainRoot, props);
      break;
    case "history":
      renderOrdersPage(mainRoot, props);
      break;
    case "bank":
      renderBankPage(mainRoot, props);
      break;
    case "adminProducts":
      renderAdminProductsPage(mainRoot, props);
      break;
    case "adminCategories":
      renderAdminCategoriesPage(mainRoot, props);
      break;
    case "adminOrders":
      renderAdminOrdersPage(mainRoot, props);
      break;
    case "adminAnalytics":
      renderAnalyticsPage(mainRoot, props);
      break;
    default:
      renderCatalogPage(mainRoot, props);
  }

  restoreUiState(section, mainRoot);
}
