export function currentPage(count: number, current?: number): number;
export function revealCurrent(container: HTMLElement | null | undefined): void;
export function pageCount(total: number, pageSize: number): number;
export function paginationPages(
  count: number,
  current: number,
  siblings?: number,
  boundaries?: number,
): (number | 'start-gap' | 'end-gap')[];
