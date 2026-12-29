// Adornments are absolutely positioned, so their widths must be reserved in
// the text box. Measure after mount and again after content or fonts change.
export function observeInputSlots(root, measureSlots, size) {
  const prefix = measureSlots && root?.querySelector(':scope > .a-input__prefix');
  const button = root?.querySelector(':scope > .a-input__post-button');
  const trailing = button || (measureSlots && root?.querySelector(':scope > .a-input__postfix'));
  if (!prefix && !trailing) return;
  const input = root.querySelector(':scope > .a-input__inner');
  if (!input) return;
  const gap = button && size !== 'large' ? 8 : 12;
  const measure = () => {
    if (prefix) input.style.setProperty('--a-input-prefix-space', prefix.offsetWidth + 12 + 'px');
    if (trailing) input.style.setProperty('--a-input-trailing-space', trailing.offsetWidth + gap + 'px');
  };
  measure();
  const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : undefined;
  if (prefix) observer?.observe(prefix, { box: 'border-box' });
  if (trailing) observer?.observe(trailing, { box: 'border-box' });
  return () => {
    observer?.disconnect();
    input.style.removeProperty('--a-input-prefix-space');
    input.style.removeProperty('--a-input-trailing-space');
  };
}
