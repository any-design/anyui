// Virtual rows start at an estimated height. Keep the newest message in view
// through remeasurement, but let the reader scroll back through history.
export function followChat(viewport) {
  let following = true;
  let lastTop = 0;
  const align = () => {
    if (!following || !viewport.clientHeight) return;
    viewport.scrollTop = viewport.scrollHeight;
    lastTop = viewport.scrollTop;
  };
  const onScroll = () => {
    const top = viewport.scrollTop;
    if (viewport.scrollHeight - viewport.clientHeight - top <= 1) following = true;
    else if (top < lastTop) following = false;
    lastTop = top;
  };
  const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(align) : undefined;
  observer?.observe(viewport);
  if (viewport.firstElementChild) observer?.observe(viewport.firstElementChild);
  viewport.addEventListener('scroll', onScroll, { passive: true });
  align();
  return {
    latest() {
      following = true;
      align();
    },
    destroy() {
      observer?.disconnect();
      viewport.removeEventListener('scroll', onScroll);
    },
  };
}
