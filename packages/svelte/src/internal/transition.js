// Cancel both frames and the fallback timer on reversal or unmount.
export function runTransition(name, active, duration, setClass, finish) {
  const prefix = name + (active ? '-enter' : '-leave');
  setClass(prefix + '-active ' + prefix + '-from');
  let frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(() => setClass(prefix + '-active ' + prefix + '-to'));
  });
  const timer = setTimeout(() => {
    cancelAnimationFrame(frame);
    setClass('');
    finish();
  }, duration);
  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
  };
}
