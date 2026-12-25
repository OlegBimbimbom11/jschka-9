export function createNotification({ id = "", text = "", type = "" } = {}) {
  const node = document.createElement("p");
  if (id) node.id = id;
  updateNotification(node, text, type === "error");
  return node;
}

export function updateNotification(node, text, isError) {
  if (!node) return;
  node.textContent = text;
  node.className = "status";
  if (text !== "") {
    node.classList.add(isError ? "status-error" : "status-success");
  }
}