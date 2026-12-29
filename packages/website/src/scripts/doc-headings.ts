export interface TocHeading {
  depth: number;
  slug: string;
  text: string;
}

function inLanguage(heading: HTMLElement, lang: string) {
  const pane = heading.closest<HTMLElement>('.localized-doc__pane');
  return !pane || pane.dataset.lang === lang;
}

// Shared anchors such as #react belong to the visible translation. Remember the
// unsuffixed slug so repeated language changes cannot accumulate suffixes.
export function prepareHeadings(doc: Document) {
  const lang = doc.documentElement.dataset.lang || 'en';
  const visible: HTMLElement[] = [];
  const hidden: HTMLElement[] = [];
  doc
    .querySelectorAll<HTMLElement>('.doc-body h1, .doc-body h2, .doc-body h3')
    .forEach((heading) => {
      (inLanguage(heading, lang) ? visible : hidden).push(heading);
    });

  const used = new Set<string>();
  [...visible, ...hidden].forEach((heading, index) => {
    const base =
      heading.dataset.headingSlug ||
      heading.id ||
      (heading.textContent || '')
        .toLowerCase()
        .trim()
        .replace(/[^\p{L}\p{N}\s-]/gu, '')
        .replace(/\s+/g, '-') ||
      `section-${index + 1}`;
    let id = base;
    let suffix = 1;
    while (used.has(id)) id = `${base}-${suffix++}`;
    if (id !== base) heading.dataset.headingSlug = base;
    if (heading.id !== id) heading.id = id;
    used.add(id);
  });
}

export function visibleHeadings(): HTMLElement[] {
  const lang = document.documentElement.dataset.lang || 'en';
  return Array.from(document.querySelectorAll<HTMLElement>('.doc-body h2, .doc-body h3')).filter(
    (heading) => inLanguage(heading, lang),
  );
}
