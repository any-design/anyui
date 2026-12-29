import { decimalPlaces, sliderStep } from './slider.js';

export function createNumberField(initial) {
  let value = Number.isFinite(initial) ? initial : null;
  function sync(input, next) {
    value = Number.isFinite(next) ? next : null;
    if (input) input.value = value === null ? '' : String(value);
  }
  function commit(input, step, notify, direction = 0) {
    if (!input || input.disabled || input.readOnly) return;
    const min = input.min === '' ? -Infinity : Number(input.min);
    const max = Math.max(min, input.max === '' ? Infinity : Number(input.max));
    let next = Number.isFinite(input.valueAsNumber) ? input.valueAsNumber : null;
    if (input.validity.badInput) next = value;
    if (direction) {
      const start = next ?? 0;
      const increment = sliderStep(step);
      const places = Math.max(decimalPlaces(start), decimalPlaces(increment));
      const sum = start + direction * increment;
      next = places <= 100 ? Number(sum.toFixed(places)) : sum;
    }
    if (next !== null) next = Math.max(min, Math.min(max, next));
    if (next !== null && !Number.isFinite(next)) next = value;
    const changed = next !== value;
    sync(input, next);
    if (changed) notify(next);
  }
  function keydown(event, step, notify) {
    if (event.isComposing || event.keyCode === 229) return false;
    if (event.key === 'Enter') {
      commit(event.currentTarget, step, notify);
      return true;
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      commit(event.currentTarget, step, notify, event.key === 'ArrowUp' ? 1 : -1);
      return true;
    }
    return false;
  }
  return { sync, commit, keydown };
}
