// Own the observer and request together. A new src or an unmount must
// invalidate both success and error callbacks from the previous image.
export function observeImage(container, src, threshold, finish) {
  if (!container || !src) return;
  const view = container.ownerDocument.defaultView;
  let observer;
  let request;
  let stopped = false;
  function load() {
    if (stopped || request) return;
    observer?.disconnect();
    request = new view.Image();
    request.onload = () => { if (!stopped) finish(true); };
    request.onerror = () => { if (!stopped) finish(false); };
    request.src = src;
  }
  if (typeof view?.IntersectionObserver === 'function') {
    const ratio = Number.isFinite(threshold) ? Math.min(1, Math.max(0, threshold)) : 0.2;
    observer = new view.IntersectionObserver((entries) => {
      if (entries.some(entry => entry.isIntersecting)) load();
    }, { threshold: ratio });
    observer.observe(container);
  } else if (typeof view?.Image === 'function') {
    load();
  } else {
    finish(false);
  }
  return () => {
    stopped = true;
    observer?.disconnect();
    if (request) request.onload = request.onerror = null;
  };
}

export function imageBackground(src) {
  return 'url(' + JSON.stringify(src) + ')';
}
