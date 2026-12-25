export function createFormField({
  id, label, type = "text", value = "", placeholder = "",
  required = false, controlClass = "", inputmode = "", autocomplete = "", error = "",
}) {
  const wrap = document.createElement("div");
  wrap.className = "form-field";

  const labelEl = document.createElement("label");
  labelEl.htmlFor = id;
  labelEl.textContent = label;

  const input = document.createElement("input");
  input.id = id;
  input.type = type;
  input.value = value;
  input.required = Boolean(required);
  if (placeholder) input.placeholder = placeholder;
  if (inputmode) input.setAttribute("inputmode", inputmode);
  if (autocomplete) input.autocomplete = autocomplete;
  input.className = controlClass ? `form-control ${controlClass}` : "form-control";

  wrap.append(labelEl, input);

  if (error) {
    const err = document.createElement("p");
    err.className = "status status-error";
    err.textContent = error;
    wrap.appendChild(err);
  }

  return { container: wrap, input };
}