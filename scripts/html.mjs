import { parseFragment } from 'parse5';

export const esc = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export function all(node, predicate) {
  const found = [];
  function visit(current) {
    if (!current) return;
    if (predicate(current)) found.push(current);
    for (const child of current.childNodes ?? []) visit(child);
  }
  visit(node);
  return found;
}

export const attr = (node, name) => node?.attrs?.find(item => item.name === name)?.value;
export const byId = (node, id) => all(node, child => attr(child, 'id') === id)[0];
export const byClass = (node, name) => all(node, child => (attr(child, 'class') ?? '').split(/\s+/).includes(name));
export const byTag = (node, name) => all(node, child => child.tagName === name);
export const textOf = node => all(node, child => child.nodeName === '#text').map(child => child.value).join('');
export const compact = node => textOf(node).replace(/\s+/g, ' ').trim();

export function setAttr(node, name, value) {
  const item = node.attrs.find(entry => entry.name === name);
  if (item) item.value = String(value);
  else node.attrs.push({ name, value: String(value) });
}

export function unsetAttr(node, name) {
  node.attrs = node.attrs.filter(entry => entry.name !== name);
}

export function setHtml(node, html) {
  if (!node) throw new Error('Missing HTML rendering target');
  node.childNodes = parseFragment(node, html).childNodes;
  for (const child of node.childNodes) child.parentNode = node;
}

export const setText = (node, value) => setHtml(node, esc(value));

export function remove(node) {
  if (node?.parentNode) node.parentNode.childNodes = node.parentNode.childNodes.filter(child => child !== node);
}

export function insertBefore(node, html) {
  const parent = node.parentNode;
  const children = parseFragment(parent, html).childNodes;
  for (const child of children) child.parentNode = parent;
  parent.childNodes.splice(parent.childNodes.indexOf(node), 0, ...children);
  return children;
}
