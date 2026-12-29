import { scrollOnKey } from '../../../svelte/src/internal/a11y.js';
import { prepareHeadings } from './doc-headings';

function applyLanguage(doc: Document, lang: string) {
  const target = lang === 'zh' ? 'zh' : 'en';
  doc.documentElement.lang = target === 'zh' ? 'zh-CN' : 'en';
  doc.documentElement.dataset.lang = target;
  doc.querySelectorAll<HTMLElement>('.localized-doc').forEach((wrapper) => {
    wrapper.dataset.lang = target;
    const preview = wrapper.querySelector('.component-previews');
    const pane = wrapper.querySelector(`:scope > .localized-doc__pane[data-lang="${target}"]`);
    const intro = pane?.querySelector('h1 + p') || pane?.querySelector('p');
    if (preview && intro && intro.nextElementSibling !== preview) {
      intro.insertAdjacentElement('afterend', preview);
    }
  });
  prepareHeadings(doc);
}

function labelCopyButtons() {
  const zh = document.documentElement.dataset.lang === 'zh';
  document.querySelectorAll<HTMLButtonElement>('.code-frame__copy').forEach((button) => {
    button.textContent = zh ? '复制' : 'Copy';
    button.setAttribute('aria-label', zh ? '复制代码' : 'Copy code');
  });
}

function prepareCodeBlocks(doc: Document) {
  doc.querySelectorAll<HTMLPreElement>('pre.astro-code').forEach((pre) => {
    if (pre.parentElement?.classList.contains('code-frame')) return;
    const frame = doc.createElement('div');
    frame.className = 'code-frame';
    pre.before(frame);
    frame.append(pre);
    if (pre.dataset.language && pre.dataset.language !== 'plaintext') {
      const badge = doc.createElement('span');
      badge.className = 'code-frame__lang';
      badge.textContent = pre.dataset.language;
      frame.append(badge);
    }
    const button = doc.createElement('button');
    button.type = 'button';
    button.className = 'code-frame__copy';
    button.textContent = doc.documentElement.dataset.lang === 'zh' ? '复制' : 'Copy';
    button.setAttribute('aria-live', 'polite');
    frame.append(button);
  });
}

// Delegate once: detached pages don't retain copy handlers or timers.
document.addEventListener('click', async (event) => {
  const button = (event.target as Element)?.closest<HTMLButtonElement>('.code-frame__copy');
  if (!button) return;
  const code = button.parentElement?.querySelector('pre')?.textContent || '';
  const zh = document.documentElement.dataset.lang === 'zh';
  let copied = false;
  try {
    await navigator.clipboard.writeText(code);
    copied = true;
  } catch {
    const helper = document.createElement('textarea');
    helper.value = code;
    helper.style.cssText = 'position:fixed;inset:0;opacity:0;pointer-events:none';
    document.body.append(helper);
    helper.select();
    try {
      copied = document.execCommand('copy');
    } catch {}
    helper.remove();
    button.focus({ preventScroll: true });
  }
  button.textContent = copied ? (zh ? '已复制' : 'Copied!') : zh ? '复制失败' : 'Copy failed';
  window.setTimeout(() => {
    if (button.isConnected) labelCopyButtons();
  }, 1400);
});

document.addEventListener('astro:before-swap', (event) => {
  // Copy live state before paint, including when storage is unavailable.
  for (const attribute of ['theme', 'data-anyui-style', 'lang', 'data-lang']) {
    const value = document.documentElement.getAttribute(attribute);
    if (value === null) event.newDocument.documentElement.removeAttribute(attribute);
    else event.newDocument.documentElement.setAttribute(attribute, value);
  }
  applyLanguage(event.newDocument, document.documentElement.dataset.lang || 'en');
  prepareCodeBlocks(event.newDocument);
});

window.addEventListener('anyui:lang-change', (event) => {
  applyLanguage(document, (event as CustomEvent).detail);
  labelCopyButtons();
  window.dispatchEvent(
    new CustomEvent('anyui:lang-applied', { detail: document.documentElement.dataset.lang }),
  );
});

// Only overflowing documentation tables need an extra keyboard stop.
const tableSizes = new ResizeObserver((entries) => {
  for (const { target } of entries) {
    if (target.scrollWidth > target.clientWidth) target.setAttribute('tabindex', '0');
    else target.removeAttribute('tabindex');
  }
});
const tableSelector = '.prose table:not(.a-table__inner)';
document.addEventListener('keydown', (event) => {
  if (event.target instanceof HTMLTableElement && event.target.matches(tableSelector)) {
    scrollOnKey(event, event.target);
  }
});

function initPage() {
  tableSizes.disconnect();
  document.querySelectorAll(tableSelector).forEach((table) => tableSizes.observe(table));
  applyLanguage(document, document.documentElement.dataset.lang || 'en');
  prepareCodeBlocks(document);
  labelCopyButtons();
  window.dispatchEvent(
    new CustomEvent('anyui:lang-applied', { detail: document.documentElement.dataset.lang }),
  );
}

document.addEventListener('astro:page-load', initPage);
initPage();

// On a full load the browser can resolve the fragment before the translated
// headings have their final IDs. Leave history traversal to the browser.
const initialUrl = location.href;
const navigation = performance.getEntriesByType('navigation')[0] as
  PerformanceNavigationTiming | undefined;
if (location.hash && navigation?.type !== 'back_forward') {
  const revealHeading = () =>
    requestAnimationFrame(() => {
      if (location.href !== initialUrl) return;
      let id: string;
      try {
        id = decodeURIComponent(location.hash.slice(1));
      } catch {
        return;
      }
      let heading = document.getElementById(id);
      if (!heading?.matches('.doc-body :is(h1, h2, h3)')) return;
      // Earlier Chinese links used suffixed IDs such as #react-1.
      if (!heading.getClientRects().length && heading.dataset.headingSlug) {
        heading = document.getElementById(heading.dataset.headingSlug);
      }
      if (!heading?.getClientRects().length) return;
      const rect = heading.getBoundingClientRect();
      const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      if (rect.top < inset || rect.bottom > window.innerHeight) {
        heading.scrollIntoView({ behavior: 'instant' });
      }
    });
  if (document.readyState === 'complete') revealHeading();
  else window.addEventListener('load', revealHeading, { once: true });
}

// Remember where the visitor left the component index. Let the router handle
// history traversal and fragment navigation.
const isOverview = (pathname: string) => pathname.replace(/\/$/, '') === '/components';
let overviewPosition = 0;
document.addEventListener('astro:before-preparation', ({ from, navigationType }) => {
  if (!isOverview(from.pathname)) return;
  // Back/forward changes the URL before the old view is swapped. A click
  // interrupting that traversal must not save the outgoing view a second time.
  if (navigationType === 'traverse' || isOverview(location.pathname)) {
    overviewPosition = window.scrollY;
  }
});
document.addEventListener('astro:before-swap', ({ navigationType, to, signal }) => {
  if (navigationType === 'traverse' || to.hash || !isOverview(to.pathname)) return;

  // A previous transition can still fire page-load during preparation. Restore
  // only after this swap, once the router has reset the viewport.
  const top = overviewPosition;
  document.addEventListener(
    'astro:after-swap',
    () => window.scrollTo({ top, behavior: 'instant' }),
    { once: true, signal },
  );
});
