// prefix[i] is the top of row i. Keep a boundary row on each side so
// fractional scroll positions and zero-height rows retain the same overscan.
export function virtualRange(prefix, scrollTop, viewportHeight, buffer) {
  const count = prefix.length - 1;
  if (count <= 0) return { start: 0, end: 0 };
  const overscan = Math.max(0, buffer || 0);
  const top = Math.max(0, scrollTop - overscan);
  let low = 0;
  let high = count - 1;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (prefix[mid + 1] < top) low = mid + 1;
    else high = mid;
  }
  const start = low;
  low = start + 1;
  high = count;
  const bottom = scrollTop + viewportHeight + overscan;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (prefix[mid] <= bottom) low = mid + 1;
    else high = mid;
  }
  return { start, end: Math.min(count, low + 1) };
}

// A row measurement can resize its parent and mount more rows. Apply the latest
// size of each row together, outside the current ResizeObserver delivery.
export function createRowResizeObserver(measure) {
  const pending = new Map();
  let frame;
  const observer = new ResizeObserver((entries) => {
    for (const entry of entries) pending.set(entry.target, entry);
    if (frame !== undefined) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      const batch = Array.from(pending.values());
      pending.clear();
      if (batch.length) measure(batch);
    });
  });
  return {
    observe(target, options) {
      observer.observe(target, options);
    },
    unobserve(target) {
      observer.unobserve(target);
      pending.delete(target);
    },
    disconnect() {
      observer.disconnect();
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = undefined;
      pending.clear();
    },
  };
}
