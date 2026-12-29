export function virtualRange(
  prefix: number[],
  scrollTop: number,
  viewportHeight: number,
  buffer: number,
): { start: number; end: number };

export function createRowResizeObserver(
  measure: (entries: ResizeObserverEntry[]) => void,
): ResizeObserver;
