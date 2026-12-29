// Keyboard helpers shared by the Vue, React and Svelte implementations.

/** Enter or Space — the keys that activate button-like and toggle controls. */
export function isActivationKey(event) {
  return event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar';
}

/**
 * Runs `action` for Enter / Space and stops the page from scrolling on Space.
 * Returns true when the key was handled.
 */
export function activateOnKey(event, action) {
  if (!isActivationKey(event) || event.repeat) return false;
  event.preventDefault();
  action(event);
  return true;
}

/**
 * Index of the single tab stop in a radio group: the checked item, or the
 * first one when nothing is checked yet.
 */
export function radioTabStop(values, selected) {
  const index = values.findIndex((value) => value === selected);
  return index < 0 ? 0 : index;
}

// The indicator and its buttons share a positioned row. Layout offsets
// stay stable during a press transform, a font change or horizontal scroll.
export function radioButtonPosition(button) {
  const row = button?.parentElement;
  const group = row?.parentElement;
  if (!row?.classList.contains('a-radio-button-group__buttons') || !group) return;
  if (group.scrollWidth > group.clientWidth) {
    const control = button.getBoundingClientRect();
    const viewport = group.getBoundingClientRect();
    if (control.left < viewport.left) group.scrollLeft += control.left - viewport.left;
    else if (control.right > viewport.right) group.scrollLeft += control.right - viewport.right;
  }
  return { width: button.offsetWidth, left: button.offsetLeft };
}

const STEPS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/**
 * Arrow / Home / End navigation for a radio group. Moves focus to the target
 * radio and clicks it, so each framework's existing click path selects it.
 * Returns true when the key was handled.
 */
export function moveRadioFocus(event, container, selector) {
  if (!container) return false;
  const items = Array.from(container.querySelectorAll(selector)).filter(
    (item) => item.getAttribute('aria-disabled') !== 'true',
  );
  if (!items.length) return false;
  let target;
  if (event.key in STEPS) {
    let step = STEPS[event.key];
    const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
    if (horizontal && getComputedStyle(container).direction === 'rtl') step = -step;
    const current = items.indexOf(event.target.closest?.(selector));
    target =
      current < 0
        ? items[step > 0 ? 0 : items.length - 1]
        : items[(current + step + items.length) % items.length];
  } else if (event.key === 'Home') {
    target = items[0];
  } else if (event.key === 'End') {
    target = items[items.length - 1];
  } else {
    return false;
  }
  event.preventDefault();
  target.focus();
  if (target.getAttribute('aria-checked') !== 'true') target.click();
  return true;
}

// WebKit doesn't reliably scroll a focused horizontal region with arrow keys.
// Preserve all shortcuts and let nested interactive controls own their keys.
export function scrollOnKey(event, region) {
  if (event.target !== region || event.defaultPrevented || event.isComposing ||
      event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  const horizontal = region.scrollWidth > region.clientWidth &&
    getComputedStyle(region).overflowX !== 'hidden';
  const vertical = region.scrollHeight > region.clientHeight &&
    getComputedStyle(region).overflowY !== 'hidden';
  if (horizontal && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
    event.preventDefault();
    region.scrollBy({ left: event.key === 'ArrowRight' ? 40 : -40, behavior: 'instant' });
  } else if ((vertical || horizontal) && (event.key === 'Home' || event.key === 'End')) {
    event.preventDefault();
    const end = event.key === 'End';
    if (vertical) region.scrollTop = end ? region.scrollHeight : 0;
    else region.scrollLeft = end ? (getComputedStyle(region).direction === 'rtl' ? -1 : 1) * region.scrollWidth : 0;
  }
}

// Wide data tables keep their native semantics. Only add a keyboard stop
// to the scroll container when there is actually more content to reveal.
export function observeTableScroll(container) {
  const update = () => {
    if (container.scrollWidth > container.clientWidth) container.tabIndex = 0;
    else container.removeAttribute('tabindex');
  };
  const keydown = (event) => scrollOnKey(event, container);
  const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : undefined;
  observer?.observe(container);
  if (container.firstElementChild) observer?.observe(container.firstElementChild);
  container.addEventListener('keydown', keydown);
  update();
  return () => {
    container.removeEventListener('keydown', keydown);
    observer?.disconnect();
  };
}
