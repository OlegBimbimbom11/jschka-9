export function createButton({ text, variant = "secondary", size = "", disabled = false, type = "button", onClick = null }) {
  const btn = document.createElement("button");
  btn.type = type;
  btn.textContent = text;
  btn.disabled = Boolean(disabled);

  const classes = ["btn"];
  if (variant) classes.push(`btn-${variant}`);
  if (size) classes.push(`btn-${size}`);
  btn.className = classes.join(" ");

  if (typeof onClick === "function") {
    btn.addEventListener("click", onClick);
  }
  return btn;
}