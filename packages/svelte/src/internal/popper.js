import { createPopperLite, flip, offset, preventOverflow } from '@popperjs/core';

const shown = new Set();
const controlSelector = 'button, a[href], input, select, textarea, [tabindex], [contenteditable="true"]';
const enabledItem = '[role="menuitem"]:not([aria-disabled="true"])';

function listen(target, type, listener, capture = false) {
  target.addEventListener(type, listener, capture);
  return () => target.removeEventListener(type, listener, capture);
}

function attribute(element, name, value) {
  const original = element.getAttribute(name);
  element.setAttribute(name, value);
  return () => {
    if (element.getAttribute(name) !== value) return;
    if (original == null) element.removeAttribute(name);
    else element.setAttribute(name, original);
  };
}

// The trigger remains mounted. Only visible popups subscribe to viewport,
// dismissal and menu events. Each component supplies its current props.
export function createPopperController(options, changed) {
  let trigger, control, popup, timer, popupId;
  let open = false;
  let restoreFocus = false;
  let pendingFocus;
  let resetAttributes = [];
  const entry = { options, hide };

  function describeTrigger() {
    resetAttributes.forEach(reset => reset());
    resetAttributes = [];
    if (!trigger) return;
    const { kind, triggerType, disabled } = options();
    control = trigger.querySelector(controlSelector) ?? trigger;
    if (triggerType === 'manual' || disabled) return;
    const set = (name, value) => resetAttributes.push(attribute(control, name, value));
    if (control === trigger) {
      set('tabindex', '0');
      if (triggerType !== 'hover' || kind === 'menu') set('role', 'button');
    }
    if (kind === 'tooltip') {
      if (open) set('aria-describedby', [control.getAttribute('aria-describedby'), popupId].filter(Boolean).join(' '));
    } else {
      if (kind === 'menu') set('aria-haspopup', 'menu');
      set('aria-expanded', String(open));
      if (open) set('aria-controls', popupId);
    }
  }

  function focusMenu(edge) {
    if (!popup || !open || popup.inert) return;
    const items = popup.querySelectorAll(enabledItem);
    const item = items[edge === 'last' ? items.length - 1 : 0];
    item?.focus({ preventScroll: true });
    const menu = item?.closest('.a-dropdown-menu, .a-popup-menu');
    if (menu && menu.scrollHeight > menu.clientHeight) {
      item.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    pendingFocus = undefined;
  }

  function show() {
    clearTimeout(timer);
    if (!trigger || open || options().disabled || control?.matches(':disabled,[aria-disabled="true"]')) return;
    const { group } = options();
    if (group) {
      for (const other of shown) {
        if (other !== entry && other.options().group === group) other.hide();
      }
    }
    shown.add(entry);
    open = true;
    describeTrigger();
    changed(true);
    // A Vue leave transition can still own the node when reopened. Wait
    // for the old inert flag to clear before focusing the menu again.
    if (pendingFocus) queueMicrotask(() => {
      if (pendingFocus) focusMenu(pendingFocus);
    });
  }

  function hide() {
    clearTimeout(timer);
    pendingFocus = undefined;
    if (!open) return;
    open = false;
    shown.delete(entry);
    describeTrigger();
    if (popup?.contains(popup.ownerDocument.activeElement)) {
      restoreFocus = true;
      control?.focus({ preventScroll: true });
      restoreFocus = false;
    }
    changed(false);
  }

  function enter() {
    if (restoreFocus || options().triggerType !== 'hover') return;
    clearTimeout(timer);
    const delay = options().openDelay;
    if (delay > 0 && !open) timer = setTimeout(show, delay);
    else show();
  }

  function leave(event) {
    if (options().triggerType !== 'hover' || contains(event.relatedTarget)) return;
    clearTimeout(timer);
    timer = setTimeout(hide, options().hideDelay);
  }

  function contains(target) {
    return target?.nodeType && (trigger?.contains(target) || popup?.contains(target));
  }

  function toggle(event) {
    if (event.defaultPrevented || options().disabled || options().triggerType === 'manual') return;
    if (event.type === 'contextmenu') event.preventDefault();
    if (open) return hide();
    if (options().kind === 'menu' && event.detail === 0) pendingFocus = 'first';
    show();
  }

  function triggerKey(event) {
    if (event.defaultPrevented || event.isComposing || event.repeat) return;
    const { kind, triggerType, disabled } = options();
    if (disabled || triggerType === 'manual') return;
    const activation = event.key === 'Enter' || event.key === ' ';
    if (kind === 'menu' && (['ArrowDown', 'ArrowUp'].includes(event.key) || (activation && triggerType === 'hover'))) {
      event.preventDefault();
      pendingFocus = event.key === 'ArrowUp' ? 'last' : 'first';
      show();
      focusMenu(pendingFocus);
    } else if (triggerType === 'contextmenu' && (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey))) {
      event.preventDefault();
      pendingFocus = 'first';
      show();
      if (kind === 'menu') focusMenu('first');
    } else if (activation && event.target === trigger && triggerType !== 'hover') {
      event.preventDefault();
      if (open) hide();
      else {
        if (kind === 'menu') pendingFocus = 'first';
        show();
      }
    }
  }

  function menuKey(event) {
    if (options().kind !== 'menu' || event.defaultPrevented || event.isComposing) return;
    const item = event.target.closest(enabledItem);
    if (!item) return;
    const items = Array.from(popup.querySelectorAll(enabledItem));
    const index = items.indexOf(item);
    let next;
    switch (event.key) {
      case 'ArrowDown': next = (index + 1) % items.length; break;
      case 'ArrowUp': next = (index + items.length - 1) % items.length; break;
      case 'Home': next = 0; break;
      case 'End': next = items.length - 1; break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (!event.repeat) item.click();
        return;
      case 'Tab':
        hide();
        return;
      default: return;
    }
    event.preventDefault();
    items[next]?.focus();
  }

  function bind(element, id) {
    trigger = element;
    popupId = id;
    describeTrigger();
    const observer = new MutationObserver(describeTrigger);
    observer.observe(element, { childList: true, subtree: true });
    const cleanup = [
      listen(element, 'mouseenter', enter),
      listen(element, 'mouseleave', leave),
      listen(element, 'focusin', enter),
      listen(element, 'focusout', leave),
      listen(element, 'keydown', triggerKey),
      listen(element, 'click', event => { if (options().triggerType === 'click') toggle(event); }),
      listen(element, 'contextmenu', event => { if (options().triggerType === 'contextmenu') toggle(event); }),
    ];
    if (open) shown.add(entry);
    return () => {
      observer.disconnect();
      cleanup.forEach(clean => clean());
      resetAttributes.forEach(reset => reset());
      resetAttributes = [];
      clearTimeout(timer);
      shown.delete(entry);
      control = trigger = undefined;
    };
  }

  function position(element, placement, distance, fixed) {
    if (!trigger) return;
    popup = element;
    const doc = trigger.ownerDocument;
    const instance = createPopperLite(trigger, popup, {
      placement,
      strategy: fixed ? 'fixed' : 'absolute',
      modifiers: [
        { ...preventOverflow, options: { padding: 8, altAxis: true } },
        { ...flip, options: { padding: 8 } },
        { ...offset, options: { offset: [0, distance] } },
      ],
    });
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => instance.update()) : undefined;
    observer?.observe(popup);
    observer?.observe(trigger);
    instance.forceUpdate();
    if (pendingFocus) focusMenu(pendingFocus);

    function outside(event) {
      if (!open || contains(event.target) || !options().closeWhenClickOutside) return;
      if (['click', 'contextmenu'].includes(options().triggerType)) hide();
    }
    function escape(event) {
      if (!open || event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
      if ([...shown].at(-1) !== entry) return;
      event.preventDefault();
      event.stopPropagation();
      hide();
    }
    const cleanup = [
      listen(element, 'mouseenter', enter),
      listen(element, 'mouseleave', leave),
      listen(element, 'focusin', enter),
      listen(element, 'focusout', leave),
      listen(element, 'keydown', menuKey),
      listen(doc, 'keydown', escape),
      listen(doc, 'pointerdown', outside, true),
      listen(doc, 'focusin', outside, true),
    ];
    return () => {
      cleanup.forEach(clean => clean());
      observer?.disconnect();
      instance.destroy();
      popup = undefined;
    };
  }

  return { bind, position, show, hide, describeTrigger };
}
