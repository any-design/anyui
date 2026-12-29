export function pageCount(total, pageSize) {
  const count = Math.ceil(total / pageSize);
  return pageSize > 0 && Number.isSafeInteger(count) ? Math.max(0, count) : 0;
}

export function currentPage(count, current) {
  return Number.isFinite(current) ? Math.max(1, Math.min(count, Math.floor(current))) : 1;
}

export function revealCurrent(container) {
  const selected = container?.querySelector('[aria-current="page"]');
  if (!selected) return;
  const left = selected.offsetLeft;
  const right = left + selected.offsetWidth;
  if (left < container.scrollLeft) container.scrollLeft = left;
  else if (right > container.scrollLeft + container.clientWidth) {
    container.scrollLeft = right - container.clientWidth;
  }
}

// Cover both boundaries and a window around the current page. A gap of one
// page is cheaper to render as a page button than as an ellipsis.
export function paginationPages(count, current, siblings = 1, boundaries = 1) {
  if (!Number.isSafeInteger(count) || count <= 0) return [];
  current = currentPage(count, current);
  const size = (value) => (Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 1);
  siblings = size(siblings);
  boundaries = Math.min(count, size(boundaries));
  const first = Math.max(
    boundaries + 2,
    Math.min(current - siblings, count - boundaries - 2 * siblings - 1),
  );
  const last = Math.min(
    count - boundaries - 1,
    Math.max(current + siblings, boundaries + 2 * siblings + 2),
  );
  const pages = [];
  const append = (start, end) => {
    for (let page = start; page <= end; page++) pages.push(page);
  };
  append(1, boundaries);
  if (first > boundaries + 2) pages.push('start-gap');
  else if (boundaries + 1 <= count - boundaries) pages.push(boundaries + 1);
  append(first, last);
  if (last < count - boundaries - 1) pages.push('end-gap');
  else if (count - boundaries > boundaries + 1) pages.push(count - boundaries);
  append(Math.max(boundaries + 1, count - boundaries + 1), count);
  return pages;
}
