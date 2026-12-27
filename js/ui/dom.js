export function $(selector, root = document) {
  return root.querySelector(selector);
}

function appendChildren(el, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

// Small element factory: h("button", { class: "x", onClick: fn }, "Label")
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key === "class") el.className = value;
    else if (key === "text") el.textContent = value;
    else if (key === "dataset") Object.assign(el.dataset, value);
    else if (key.startsWith("on") && typeof value === "function") el.addEventListener(key.slice(2).toLowerCase(), value);
    else if (key === "hidden" || key === "disabled") el[key] = true;
    else el.setAttribute(key, value === true ? "" : String(value));
  }
  appendChildren(el, children);
  return el;
}

export function setContent(el, ...children) {
  el.replaceChildren();
  appendChildren(el, children);
}

export function withArrow(label, arrow = "→") {
  return [`${label} `, h("span", { "aria-hidden": "true", text: arrow })];
}

// French plural: 0 and 1 are singular.
export function plural(count, singular, pluralForm = `${singular}s`) {
  return `${count} ${count > 1 ? pluralForm : singular}`;
}

// Deterministic shuffle (stable for a given seed) returning { text, id } items.
export function seededShuffle(items, seedText) {
  const arr = items.map((text, id) => ({ text, id }));
  let hash = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    hash = ((hash << 5) - hash + seedText.charCodeAt(i)) | 0;
  }
  for (let i = arr.length - 1; i > 0; i -= 1) {
    hash = (Math.imul(hash, 1664525) + 1013904223) | 0;
    const j = Math.abs(hash) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Never return the original order when there is more than one item.
  if (arr.length > 1 && arr.every((item, index) => item.id === index)) {
    arr.push(arr.shift());
  }
  return arr;
}
