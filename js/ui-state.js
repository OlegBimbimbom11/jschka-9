//Состояние интерфейса между отрисовками: незавершённый ввод и фокус.
//Хранится только в памяти вкладки, в localStorage не пишется и бизнес-данных не касается.

const drafts = new Map();
const radioDrafts = new Map();
let draftSection = "";
let focusMark = null;

const FIELD_SELECTOR = "input[id], select[id], textarea[id]";

//Путь к элементу от body: индексы среди дочерних элементов
function pathOf(el) {
  const path = [];
  let node = el;
  while (node && node !== document.body) {
    const parent = node.parentElement;
    if (!parent) return null;
    path.unshift(Array.prototype.indexOf.call(parent.children, node));
    node = parent;
  }
  return node === document.body ? path : null;
}

//Обратный проход по сохранённому пути
function elementByPath(path) {
  let node = document.body;
  for (const index of path) {
    node = node.children[index];
    if (!node) return null;
  }
  return node;
}

//Ближайшая карточка или строка с data-id: защита от попадания в чужой экземпляр
function ownerOf(el) {
  const owner = el.closest("[data-id]");
  return owner ? owner.dataset.id : "";
}

//Снимок фокуса: id, путь, подпись кнопки и позиция курсора
function readFocus() {
  const el = document.activeElement;
  if (!el || el === document.body || el.tagName === "IFRAME") return null;
  const path = pathOf(el);
  if (!path) return null;
  return {
    id: el.id || "",
    path,
    tag: el.tagName,
    text: el.tagName === "BUTTON" ? el.textContent : "",
    navKey: el.dataset.navKey || "",
    owner: ownerOf(el),
    start: typeof el.selectionStart === "number" ? el.selectionStart : null,
    end: typeof el.selectionEnd === "number" ? el.selectionEnd : null,
  };
}

//Возврат фокуса только на тот же самый элемент
function writeFocus(mark) {
  if (!mark) return;
  let el = mark.id ? document.getElementById(mark.id) : null;
  if (!el) el = elementByPath(mark.path);
  if (!el || el.tagName !== mark.tag) return;
  if (ownerOf(el) !== mark.owner) return;
  if (mark.tag === "BUTTON") {
    const sameText = el.textContent === mark.text;
    const sameNav = mark.navKey !== "" && el.dataset.navKey === mark.navKey;
    if (!sameText && !sameNav) return;
  }
  el.focus({ preventScroll: true });
  if (mark.start !== null && typeof el.setSelectionRange === "function") {
    try {
      el.setSelectionRange(mark.start, mark.end);
    } catch (e) {
      //email и number не поддерживают выделение, курсор остаётся в конце
    }
  }
}

//Снимается до пересборки экрана. Смена раздела черновики не переносит
export function captureUiState(section, root) {
  focusMark = readFocus();
  if (!root) return;

  if (section !== draftSection) {
    drafts.clear();
    radioDrafts.clear();
    draftSection = section;
    return;
  }

  for (const field of root.querySelectorAll(FIELD_SELECTOR)) {
    if (field.type === "radio" || field.type === "checkbox") continue;
    drafts.set(field.id, field.value);
  }

  radioDrafts.clear();
  for (const radio of root.querySelectorAll('input[type="radio"]:checked')) {
    if (radio.name) radioDrafts.set(radio.name, radio.value);
  }
}

//Возвращается после пересборки. Исчезнувшие поля из черновиков удаляются
export function restoreUiState(section, root) {
  if (!root || section !== draftSection) {
    writeFocus(focusMark);
    return;
  }

  const alive = new Set();
  for (const field of root.querySelectorAll(FIELD_SELECTOR)) {
    alive.add(field.id);
    if (!drafts.has(field.id)) continue;
    const value = drafts.get(field.id);
    if (field.tagName === "SELECT" && !Array.from(field.options).some((o) => o.value === value)) continue;
    if (field.value !== value) field.value = value;
  }
  for (const id of Array.from(drafts.keys())) {
    if (!alive.has(id)) drafts.delete(id);
  }

  const groups = new Set();
  for (const radio of root.querySelectorAll('input[type="radio"]')) {
    if (!radio.name) continue;
    groups.add(radio.name);
    if (radioDrafts.get(radio.name) === radio.value) radio.checked = true;
  }
  for (const name of Array.from(radioDrafts.keys())) {
    if (!groups.has(name)) radioDrafts.delete(name);
  }

  writeFocus(focusMark);
}

//Точечный сброс: вызывается там, где в №8 поле очищалось вручную
export function clearFieldDrafts(ids) {
  for (const id of ids) drafts.delete(id);
}