// ===============================
// UI HELPERS - WELA MANAGEMENT
// ===============================

export function createButton({
  text = "",
  type = "primary", // primary | outline | danger
  icon = null,
  onClick = null
}) {
  const btn = document.createElement("button");

  btn.type = "button";
  btn.className = `btn btn-${type}`;

  if (icon) {
    const i = document.createElement("i");
    i.className = icon;
    btn.appendChild(i);
  }

  if (text) {
    const span = document.createElement("span");
    span.textContent = text;
    btn.appendChild(span);
  }

  if (onClick) {
    btn.addEventListener("click", onClick);
  }

  return btn;
}
