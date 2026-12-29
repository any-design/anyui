// Each framework can be bundled separately in the same document. Share one
// overlay stack and the scroll locks across independently mounted app roots.
const key = Symbol.for('@any-design/anyui/overlays');
const focusSelector = 'a[href], button, input, textarea, select, [tabindex], [contenteditable="true"]';

function focusable(root) {
  return Array.from(root.querySelectorAll(focusSelector)).filter(node =>
    node.tabIndex >= 0 && !node.matches(':disabled,[aria-disabled="true"]') &&
    !node.closest('[inert],[hidden]') && node.getClientRects().length &&
    getComputedStyle(node).visibility !== 'hidden',
  );
}

function inside(root, node) {
  if (root.contains(node)) return true;
  // A menu rendered under body can still belong to a control in the dialog.
  const popup = node?.closest?.('.a-popper__popup');
  return popup?.id && Array.from(root.querySelectorAll('[aria-controls]')).some(
    control => control.getAttribute('aria-controls')?.split(/\s+/).includes(popup.id),
  );
}

function focusFirst(root) {
  const items = focusable(root);
  (items.find(item => item.hasAttribute('autofocus')) ?? items[0] ?? root).focus({ preventScroll: true });
}

function lockScroll(locks, target) {
  const lock = locks.get(target) ?? {
    count: 0,
    hadClass: target.classList.contains('a-scroll-locked'),
    overflow: target.style.overflow,
  };
  if (!lock.count++) {
    target.classList.add('a-scroll-locked');
    target.style.overflow = 'hidden';
    locks.set(target, lock);
  }
  return () => {
    if (--lock.count) return;
    if (!lock.hadClass) target.classList.remove('a-scroll-locked');
    if (target.style.overflow === 'hidden') target.style.overflow = lock.overflow;
    locks.delete(target);
  };
}

function createStack(doc) {
  const layers = [];
  const top = () => layers.reduce((current, layer) =>
    !current || layer.order >= current.order ? layer : current, undefined);
  function keydown(event) {
    const layer = top();
    if (!layer || event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      if (!event.repeat) layer.close();
      return;
    }
    if (!layer.modal || event.key !== 'Tab') return;
    const items = focusable(layer.root);
    const first = items[0] ?? layer.root;
    const last = items.at(-1) ?? layer.root;
    const current = doc.activeElement;
    if (!items.length || !layer.root.contains(current) || current === layer.root ||
        current === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus({ preventScroll: true });
    }
  }
  function focusin(event) {
    const layer = top();
    if (layer?.modal && !inside(layer.root, event.target)) focusFirst(layer.root);
  }
  doc.defaultView.addEventListener('keydown', keydown);
  doc.addEventListener('focusin', focusin);
  function destroy() {
    doc.defaultView.removeEventListener('keydown', keydown);
    doc.removeEventListener('focusin', focusin);
    delete doc[key];
  }
  return { layers, top, destroy, locks: new WeakMap() };
}

export function attachOverlay(root, { modal, order, lock, target, close }) {
  const doc = root.ownerDocument;
  const stack = doc[key] ??= createStack(doc);
  const layer = { root, modal, order, close, previous: doc.activeElement };
  stack.layers.push(layer);
  let scrollTarget = doc.body;
  if (target && target !== 'document.body') {
    try { scrollTarget = doc.querySelector(target) ?? doc.body; }
    catch { /* invalid selector: lock the document instead */ }
  }
  const unlock = lock ? lockScroll(stack.locks, scrollTarget) : undefined;
  queueMicrotask(() => {
    if (stack.top() === layer && root.isConnected && !inside(root, doc.activeElement)) focusFirst(root);
  });

  return () => {
    const index = stack.layers.indexOf(layer);
    if (index < 0) return;
    const restore = stack.top() === layer && (modal || inside(root, doc.activeElement) || doc.activeElement === doc.body);
    stack.layers.splice(index, 1);
    for (const other of stack.layers) {
      if (root.contains(other.previous)) other.previous = layer.previous;
    }
    unlock?.();
    if (!stack.layers.length) stack.destroy();
    if (restore) {
      if (layer.previous?.isConnected && !layer.previous.closest('[inert]')) {
        layer.previous.focus?.({ preventScroll: true });
      }
      const active = stack.top();
      if (active?.modal && !inside(active.root, doc.activeElement)) focusFirst(active.root);
    }
  };
}
