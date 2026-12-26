import { GOOGLE_CLIENT_ID, STORAGE_KEYS } from "./constants.js";
import { readFromStorage } from "./storage.js";
import {
  isValidBank,
  isValidOrder,
  isValidOrderAdmin,
  isValidProfile,
  readAmount,
  readId,
  readPrice,
} from "./validators.js";
import { getState } from "./store.js";
import {
  countGoodsByState,
  countProductsInCategory,
  deleteCategory,
  deleteProduct,
  findGood,
  getFilteredGoods,
  getTopProducts,
  loadCatalog,
  saveCategory,
  saveProduct,
  setArchived,
  sortByPrice,
} from "./catalog.js";
import {
  addToCart,
  calculateCartTotal,
  clearCart,
  decreaseQuantity,
  getArchivedCartNames,
  increaseQuantity,
  removePosition,
} from "./cart.js";
import { loginUser, loginWithGooglePayload, logoutUser, registerUser } from "./account.js";
import { getUserOrders, handleCheckoutSubmit } from "./orders.js";
import {
  getAvailableCredit,
  handleBorrow,
  handleRepay,
  handleTopUp,
  isOrderPaid,
  payOrder,
  prepareBank,
} from "./bank.js";
import { canAdminAction, changeStage, getFulfillment } from "./admin.js";
import { renderActivePage, renderAppShell, setStorageWarning } from "./ui.js";
import { clearFieldDrafts } from "./ui-state.js";

const emptyMsg = () => ({ text: "", isError: false });

//Поля формы товара, которые в №8 очищались вручную
const PRODUCT_FORM_FIELDS = ["product-id", "product-name", "product-category", "product-price"];

const uiState = {
  activeSection: "catalog",
  isCheckoutOpen: false,
  showGoLogin: false,
  editingProductId: null,
  paidFilter: "all",
  stageFilter: "all",
  messages: {
    filter: emptyMsg(),
    details: emptyMsg(),
    cart: emptyMsg(),
    checkout: emptyMsg(),
    register: emptyMsg(),
    login: emptyMsg(),
    google: emptyMsg(),
    adminMode: emptyMsg(),
    history: emptyMsg(),
    topup: emptyMsg(),
    borrow: emptyMsg(),
    repay: emptyMsg(),
    adminProducts: emptyMsg(),
    adminCategories: emptyMsg(),
    adminOrders: emptyMsg(),
    analytics: emptyMsg(),
  },
};

function setUiMessage(key, text, isError = false) {
  uiState.messages[key] = { text, isError };
}

function clearTransientMessages() {
  for (const key of Object.keys(uiState.messages)) {
    uiState.messages[key] = emptyMsg();
  }
  uiState.showGoLogin = false;
}

function loadSavedData() {
  const s = getState();
  const problems = [];

  const savedProfile = readFromStorage(STORAGE_KEYS.PROFILE);
  if (savedProfile.status === "ok" && isValidProfile(savedProfile.value)) {
    s.profile = savedProfile.value;
  } else if (savedProfile.status !== "empty") {
    problems.push("профиль");
  }

  const savedCart = readFromStorage(STORAGE_KEYS.CART);
  if (s.catalogLoaded && savedCart.status === "ok" && Array.isArray(savedCart.value)) {
    for (const pos of savedCart.value) {
      if (
        pos &&
        Number.isInteger(pos.productId) &&
        findGood(pos.productId) &&
        Number.isInteger(pos.quantity) &&
        pos.quantity > 0
      ) {
        s.cart.push({ productId: pos.productId, quantity: pos.quantity });
      } else {
        problems.push("позиция корзины");
      }
    }
  } else if (s.catalogLoaded && savedCart.status !== "empty") {
    problems.push("корзина");
  }

  const savedOrders = readFromStorage(STORAGE_KEYS.ORDERS);
  if (savedOrders.status === "ok" && Array.isArray(savedOrders.value)) {
    for (const o of savedOrders.value) {
      if (isValidOrder(o)) s.orders.push(o);
      else s.ordersBroken = true;
    }
  } else if (savedOrders.status !== "empty") {
    s.ordersBroken = true;
  }
  if (s.ordersBroken) problems.push("история заказов");

  const savedBank = readFromStorage(STORAGE_KEYS.BANK);
  if (savedBank.status === "ok" && isValidBank(savedBank.value)) {
    s.bank = savedBank.value;
  } else if (savedBank.status !== "empty") {
    s.bankBroken = true;
    problems.push("банковские счета");
  }

  const savedAdmin = readFromStorage(STORAGE_KEYS.ORDER_ADMIN);
  if (savedAdmin.status === "ok" && isValidOrderAdmin(savedAdmin.value)) {
    s.orderAdmin = savedAdmin.value;
  } else if (savedAdmin.status !== "empty") {
    s.orderAdminBroken = true;
    problems.push("стадии заказов");
  }

  if (s.catalogBroken) problems.push("каталог товаров");
  if (problems.length) {
    setStorageWarning(`Часть сохранённых данных повреждена (${problems.join(", ")}).`);
  }
}

function navigateTo(section) {
  const s = getState();
  const logged = s.session.isLoggedIn && Boolean(s.profile);
  let target = section;

  if ((target === "history" || target === "bank") && !logged) {
    target = "account";
  }
  if (target.startsWith("admin") && !s.session.isAdmin) {
    target = "account";
  }

  clearTransientMessages();
  uiState.activeSection = target;
  renderApp();
}

function mountGoogleButton(container) {
  if (!container) return;
  if (typeof google === "undefined" || !google.accounts || !google.accounts.id) {
    setTimeout(() => mountGoogleButton(container), 250);
    return;
  }

  google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: (response) => {
      try {
        const base64Url = response.credential.split(".")[1];
        const jsonPayload = decodeURIComponent(
          atob(base64Url.replace(/-/g, "+").replace(/_/g, "/"))
            .split("")
            .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
            .join("")
        );
        const err = loginWithGooglePayload(JSON.parse(jsonPayload));
        if (err) {
          setUiMessage("google", err, true);
          renderApp();
          return;
        }
        prepareBank();
        clearTransientMessages();
        uiState.activeSection = "account";
        renderApp();
      } catch (e) {
        setUiMessage("google", "Не удалось обработать ответ от Google.", true);
        renderApp();
      }
    },
  });

  google.accounts.id.renderButton(container, {
    theme: "filled_black",
    size: "large",
    locale: "ru",
    width: Math.max(240, Math.min(320, container.clientWidth || 320)),
  });
}

function buildCartItemsList() {
  const s = getState();
  const list = [];
  for (const pos of s.cart) {
    const good = findGood(pos.productId);
    if (!good) continue;
    list.push({
      id: good.id,
      name: good.name,
      price: good.price,
      quantity: pos.quantity,
      isArchived: Boolean(good.isArchived),
      cost: good.price * pos.quantity,
    });
  }
  return list;
}

function getPageProps(section) {
  const s = getState();
  const logged = s.session.isLoggedIn && Boolean(s.profile);

  if (section === "catalog") {
    const safeCategory =
      s.session.currentCategory !== "Все товары" && !s.categories.includes(s.session.currentCategory)
        ? "Все товары"
        : s.session.currentCategory;
    const selectedGood =
      s.session.selectedId !== null ? findGood(s.session.selectedId) : null;

    return {
      categories: s.categories,
      currentCategory: safeCategory,
      priceOrder: s.session.priceOrder,
      searchText: s.session.searchText,
      minPrice: s.session.minPrice,
      maxPrice: s.session.maxPrice,
      items: sortByPrice(getFilteredGoods()),
      selectedGood: selectedGood && !selectedGood.isArchived ? selectedGood : null,
      filterMsg: uiState.messages.filter,
      detailsMsg: uiState.messages.details,
      onSelectCategory: (name) => {
        s.session.currentCategory = name;
        setUiMessage("filter", "");
        renderApp();
      },
      onSort: (order) => {
        s.session.priceOrder = order;
        renderApp();
      },
      onApplyFilters: (rawSearch, rawMin, rawMax) => {
        const min = readPrice(rawMin);
        const max = readPrice(rawMax);
        if (Number.isNaN(min) || Number.isNaN(max)) {
          setUiMessage("filter", "Цена должна быть неотрицательным числом.", true);
          renderApp();
          return;
        }
        if (min !== null && max !== null && min > max) {
          setUiMessage("filter", "Минимальная цена больше максимальной.", true);
          renderApp();
          return;
        }
        s.session.searchText = rawSearch.trim().toLowerCase();
        s.session.minPrice = min;
        s.session.maxPrice = max;
        setUiMessage("filter", "");
        renderApp();
      },
      onResetFilters: () => {
        s.session.searchText = "";
        s.session.minPrice = null;
        s.session.maxPrice = null;
        s.session.currentCategory = "Все товары";
        s.session.priceOrder = "";
        clearFieldDrafts(["search-input", "min-price", "max-price"]);
        setUiMessage("filter", "");
        renderApp();
      },
      onShowDetails: (rawId) => {
        const id = typeof rawId === "number" ? rawId : readId(String(rawId));
        const good = id === null ? null : findGood(id);
        if (!good || good.isArchived) {
          s.session.selectedId = null;
          setUiMessage("details", "Товар с таким ID не найден.", true);
          renderApp();
          return;
        }
        s.session.selectedId = good.id;
        setUiMessage("details", "");
        renderApp();
      },
      onAddToCart: (productId) => {
        if (productId !== null && productId !== undefined) {
          const good = findGood(productId);
          if (!good || good.isArchived) {
            s.session.selectedId = null;
            setUiMessage("details", "Товар недоступен для добавления.", true);
            renderApp();
            return;
          }
          s.session.selectedId = good.id;
        }
        const out = {};
        const err = addToCart(out);
        if (err) {
          setUiMessage("details", err, true);
        } else {
          setUiMessage("details", `«${out.name}» добавлен в корзину.`, false);
        }
        renderApp();
      },
    };
  }
  if (section === "cart") {
    const items = buildCartItemsList();
    const units = items.reduce((sum, item) => sum + item.quantity, 0);
    if (items.length === 0) uiState.isCheckoutOpen = false;

    return {
      items,
      positions: items.length,
      units,
      total: calculateCartTotal(),
      isCheckoutOpen: uiState.isCheckoutOpen,
      showGoLogin: uiState.showGoLogin,
      cartMsg: uiState.messages.cart,
      checkoutMsg: uiState.messages.checkout,
      defaultRecipient: s.profile ? s.profile.name : "",
      onMinus: (id) => {
        const err = decreaseQuantity(id);
        setUiMessage("cart", err || "", Boolean(err));
        renderApp();
      },
      onPlus: (id) => {
        const err = increaseQuantity(id);
        setUiMessage("cart", err || "", Boolean(err));
        renderApp();
      },
      onRemove: (id) => {
        const err = removePosition(id);
        setUiMessage("cart", err || "", Boolean(err));
        renderApp();
      },
      onClear: () => {
        const err = clearCart();
        setUiMessage("cart", err || "", Boolean(err));
        uiState.isCheckoutOpen = false;
        renderApp();
      },
      onOpenCheckout: () => {
        setUiMessage("checkout", "");
        uiState.showGoLogin = false;
        if (s.cart.length === 0) {
          setUiMessage("checkout", "Добавьте товары в корзину", true);
          renderApp();
          return;
        }
        if (!logged) {
          uiState.showGoLogin = true;
          setUiMessage("checkout", "Для оформления заказа выполните учебный вход.", true);
          renderApp();
          return;
        }
        const archived = getArchivedCartNames();
        if (archived.length) {
          setUiMessage("checkout", `В корзине есть архивные товары: ${archived.join(", ")}.`, true);
          renderApp();
          return;
        }
        uiState.isCheckoutOpen = true;
        renderApp();
      },
      onGoLogin: () => navigateTo("account"),
      onCloseCheckout: () => {
        uiState.isCheckoutOpen = false;
        setUiMessage("checkout", "");
        renderApp();
      },
      onSubmitCheckout: (payload) => {
        const out = {};
        const err = handleCheckoutSubmit(payload, out);
        uiState.showGoLogin = Boolean(out.showLogin);
        if (err) {
          setUiMessage("checkout", err, true);
          renderApp();
          return;
        }
        uiState.isCheckoutOpen = false;
        setUiMessage("cart", "");
        setUiMessage(
          "checkout",
          `Заказ №${out.order.id} на ${out.order.total.toLocaleString("ru-RU")} ₽. Учебный заказ создан.`,
          false
        );
        renderApp();
      },
    };
  }

  if (section === "account") {
    return {
      isLoggedIn: logged,
      profile: s.profile,
      ordersCount: logged ? getUserOrders().length : 0,
      isAdmin: s.session.isAdmin,
      regMsg: uiState.messages.register,
      loginMsg: uiState.messages.login,
      googleMsg: uiState.messages.google,
      adminMsg: uiState.messages.adminMode,
      onRegister: (formData) => {
        const out = {};
        const err = registerUser(formData, out);
        if (err) {
          setUiMessage("register", err, true);
          renderApp();
          return;
        }
        prepareBank();
        clearTransientMessages();
        renderApp();
      },
      onLogin: (email) => {
        const err = loginUser(email);
        if (err) {
          setUiMessage("login", err, true);
          renderApp();
          return;
        }
        prepareBank();
        clearTransientMessages();
        renderApp();
      },
      onLogout: () => {
        logoutUser();
        uiState.isCheckoutOpen = false;
        clearTransientMessages();
        renderApp();
      },
      onToggleAdmin: () => {
        if (!logged) {
          setUiMessage("adminMode", "Для режима администратора выполните учебный вход.", true);
          renderApp();
          return;
        }
        s.session.isAdmin = !s.session.isAdmin;
        clearTransientMessages();
        if (s.session.isAdmin) {
          uiState.activeSection = "adminProducts";
        }
        renderApp();
      },
      onMountGoogle: mountGoogleButton,
    };
  }

  if (section === "history") {
    return {
      orders: logged ? getUserOrders() : [],
      bankBroken: s.bankBroken,
      isOrderPaid,
      historyMsg: uiState.messages.history,
      onPay: (orderId) => {
        const out = {};
        const err = payOrder(orderId, out);
        if (err) {
          setUiMessage("history", err, true);
        } else {
          setUiMessage("history", `Учебная оплата выполнена: заказ №${orderId}.`, false);
        }
        renderApp();
      },
    };
  }

  if (section === "bank") {
    return {
      isLoggedIn: logged,
      bankBroken: s.bankBroken,
      bank: s.bank,
      profile: s.profile,
      orders: logged ? getUserOrders().slice().reverse() : [],
      availableCredit: s.bank ? getAvailableCredit(s.bank) : 0,
      isOrderPaid,
      topupMsg: uiState.messages.topup,
      borrowMsg: uiState.messages.borrow,
      repayMsg: uiState.messages.repay,
      onTopUp: (rawAmount) => {
        const out = {};
        const err = handleTopUp(readAmount(rawAmount), out);
        if (!err) clearFieldDrafts(["topup-amount"]);
        setUiMessage("topup", err || "Debit пополнен.", Boolean(err));
        renderApp();
      },
      onBorrow: (rawAmount) => {
        const out = {};
        const err = handleBorrow(readAmount(rawAmount), out);
        if (!err) clearFieldDrafts(["borrow-amount"]);
        setUiMessage("borrow", err || "Перевод в кредит выполнен.", Boolean(err));
        renderApp();
      },
      onRepay: (rawAmount) => {
        const out = {};
        const err = handleRepay(readAmount(rawAmount), out);
        if (!err) clearFieldDrafts(["repay-amount"]);
        setUiMessage("repay", err || "Долг погашен.", Boolean(err));
        renderApp();
      },
    };
  }

  if (section === "adminProducts") {
    const editingProduct =
      uiState.editingProductId !== null ? findGood(uiState.editingProductId) : null;

    return {
      goods: s.goods,
      categories: s.categories,
      counts: countGoodsByState(),
      editingProduct,
      productsMsg: uiState.messages.adminProducts,
      onEdit: (id) => {
        uiState.editingProductId = id;
        clearFieldDrafts(PRODUCT_FORM_FIELDS);
        setUiMessage("adminProducts", `Товар ID ${id} загружен в форму.`, false);
        renderApp();
      },
      onToggleArchive: (id, archive) => {
        const err = setArchived(id, archive);
        if (err) {
          setUiMessage("adminProducts", err, true);
        } else {
          setUiMessage(
            "adminProducts",
            archive ? "Товар перенесён в архив." : "Товар восстановлен.",
            false
          );
        }
        renderApp();
      },
      onDelete: (id) => {
        const g = findGood(id);
        const ok = g ? window.confirm(`Удалить товар «${g.name}» окончательно?`) : false;
        const err = deleteProduct(id, ok);
        if (err) {
          setUiMessage("adminProducts", err, true);
        } else {
          if (uiState.editingProductId === id) uiState.editingProductId = null;
          setUiMessage("adminProducts", "Товар удалён.", false);
        }
        renderApp();
      },
      onSaveProduct: ({ idText, name, category, priceText }) => {
        const out = {};
        const err = saveProduct(
          { idText, name, category, price: readAmount(priceText) },
          out
        );
        if (err) {
          setUiMessage("adminProducts", err, true);
          renderApp();
          return;
        }
        uiState.editingProductId = null;
        clearFieldDrafts(PRODUCT_FORM_FIELDS);
        setUiMessage(
          "adminProducts",
          out.addedId ? `Товар добавлен, ID ${out.addedId}.` : `Товар ID ${out.editedId} изменён.`,
          false
        );
        renderApp();
      },
      onResetProductForm: () => {
        uiState.editingProductId = null;
        clearFieldDrafts(PRODUCT_FORM_FIELDS);
        setUiMessage("adminProducts", "");
        renderApp();
      },
    };
  }

  if (section === "adminCategories") {
    return {
      categories: s.categories,
      editingCategory: s.session.editingCategory,
      categoriesMsg: uiState.messages.adminCategories,
      countFn: countProductsInCategory,
      onStartRename: (name) => {
        s.session.editingCategory = name;
        clearFieldDrafts(["category-name"]);
        setUiMessage("adminCategories", "");
        renderApp();
      },
      onCancelRename: () => {
        s.session.editingCategory = null;
        clearFieldDrafts(["category-name"]);
        setUiMessage("adminCategories", "");
        renderApp();
      },
      onDeleteCategory: (name) => {
        const err = deleteCategory(name);
        if (err) {
          setUiMessage("adminCategories", err, true);
        } else {
          if (s.session.editingCategory === name) s.session.editingCategory = null;
          setUiMessage("adminCategories", `Категория «${name}» удалена.`, false);
        }
        renderApp();
      },
      onSaveCategory: (rawName) => {
        const out = {};
        const err = saveCategory(
          { name: rawName, editingCategory: s.session.editingCategory },
          out
        );
        if (err) {
          setUiMessage("adminCategories", err, true);
          renderApp();
          return;
        }
        if (s.session.editingCategory && s.session.currentCategory === s.session.editingCategory) {
          s.session.currentCategory = out.newName;
        }
        s.session.editingCategory = null;
        clearFieldDrafts(["category-name"]);
        setUiMessage("adminCategories", out.message || "Сохранено.", false);
        renderApp();
      },
    };
  }

  if (section === "adminOrders") {
    const isBroken = s.ordersBroken || s.bankBroken || s.orderAdminBroken;
    if (isBroken) {
      setUiMessage("adminOrders", "Данные заказов, банка или стадий повреждены: список отключён.", true);
    }

    const filtered = isBroken
      ? []
      : s.orders
          .slice()
          .sort((a, b) => a.id - b.id)
          .filter((o) => {
            const paid = isOrderPaid(o.id);
            const stage = getFulfillment(o.id);
            if ((uiState.paidFilter === "paid" && !paid) || (uiState.paidFilter === "unpaid" && paid)) {
              return false;
            }
            if (uiState.stageFilter !== "all" && stage !== uiState.stageFilter) {
              return false;
            }
            return true;
          });

    return {
      orders: filtered,
      paidFilter: uiState.paidFilter,
      stageFilter: uiState.stageFilter,
      ordersMsg: uiState.messages.adminOrders,
      isBroken,
      isOrderPaid,
      getFulfillment,
      onFilterChange: (paidVal, stageVal) => {
        uiState.paidFilter = paidVal;
        uiState.stageFilter = stageVal;
        setUiMessage("adminOrders", "");
        renderApp();
      },
      onChangeStage: (orderId, target) => {
        const accessErr = canAdminAction({
          isLoggedIn: s.session.isLoggedIn,
          profile: s.profile,
          isAdmin: s.session.isAdmin,
          catalogBroken: s.catalogBroken,
          catalogLoaded: s.catalogLoaded,
          needCatalog: false,
        });
        if (accessErr) {
          setUiMessage("adminOrders", accessErr, true);
          renderApp();
          return;
        }
        const err = changeStage(orderId, target);
        if (err) {
          setUiMessage("adminOrders", err, true);
        } else {
          setUiMessage("adminOrders", `Заказ №${orderId}: стадия ${target}.`, false);
        }
        renderApp();
      },
    };
  }

  if (section === "adminAnalytics") {
    const isBroken = s.ordersBroken || s.bankBroken || !s.bank || s.catalogBroken || !s.catalogLoaded;
    if (isBroken) {
      setUiMessage("analytics", "Данные заказов, банка или каталога недоступны или повреждены.", true);
      return {
        isBroken: true,
        analyticsMsg: uiState.messages.analytics,
        stats: null,
        top: [],
      };
    }

    setUiMessage("analytics", "");
    const counts = countGoodsByState();
    const paidIds = new Set(s.orders.filter((o) => isOrderPaid(o.id)).map((o) => o.id));
    const paidOrders = s.orders.filter((o) => paidIds.has(o.id));
    const sales = paidOrders.reduce((sum, o) => sum + o.total, 0);
    const units = paidOrders.reduce(
      (sum, o) => sum + o.items.reduce((a, i) => a + i.quantity, 0),
      0
    );

    return {
      isBroken: false,
      analyticsMsg: uiState.messages.analytics,
      stats: {
        active: counts.active,
        archived: counts.archived,
        total: s.orders.length,
        paid: paidOrders.length,
        unpaid: s.orders.length - paidOrders.length,
        sales,
        average: paidOrders.length ? sales / paidOrders.length : 0,
        units,
      },
      top: getTopProducts(paidIds),
    };
  }

  return {};
}

function renderApp() {
  const s = getState();
  const logged = s.session.isLoggedIn && Boolean(s.profile);
  const cartUnits = s.cart.reduce((sum, pos) => sum + pos.quantity, 0);

  if ((uiState.activeSection === "history" || uiState.activeSection === "bank") && !logged) {
    uiState.activeSection = "account";
  }
  if (uiState.activeSection.startsWith("admin") && !s.session.isAdmin) {
    uiState.activeSection = "account";
  }

  renderAppShell({
    activeSection: uiState.activeSection,
    cartUnits,
    userName: s.profile ? s.profile.name : "",
    isLoggedIn: logged,
    isAdmin: s.session.isAdmin,
    onNavigate: navigateTo,
  });

  renderActivePage(uiState.activeSection, getPageProps(uiState.activeSection));
}

async function startApp() {
  const loadOut = {};
  const loadErr = await loadCatalog(loadOut);
  if (loadErr) setStorageWarning(loadErr);
  if (loadOut.storageWarning) setStorageWarning(loadOut.storageWarning);
  loadSavedData();
  renderApp();
}

startApp();
