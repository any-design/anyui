export function decimalPlaces(number) {
  const [mantissa, exponent = 0] = String(number).split('e');
  return Math.max(0, (mantissa.split('.')[1]?.length ?? 0) - Number(exponent));
}

export function sliderStep(step) {
  return Number.isFinite(step) && step > 0 ? step : 1;
}

export function sliderValue(raw, min, max, step) {
  if (Number.isNaN(raw) || raw <= min || max <= min) return min;
  if (raw >= max) return max;
  const increment = sliderStep(step);
  const snapped = min + Math.round((raw - min) / increment) * increment;
  const places = Math.max(decimalPlaces(min), decimalPlaces(increment));
  const rounded = places <= 100 ? Number(snapped.toFixed(places)) : snapped;
  // An upper bound off the step grid is still a selectable endpoint.
  if (max - raw < Math.abs(rounded - raw)) return max;
  return Math.min(max, Math.max(min, rounded));
}

// At an off-grid maximum, decrement to the preceding step, not max - step.
export function sliderKeyValue(key, value, min, max, step) {
  const increment = sliderStep(step);
  switch (key) {
    case 'Home': return min;
    case 'End': return max;
    case 'ArrowRight':
    case 'ArrowUp':
      return sliderValue(value + increment, min, max, increment);
    case 'ArrowLeft':
    case 'ArrowDown': {
      const index = Math.round((value - min) / increment);
      const snapped = sliderValue(min + index * increment, min, max, increment);
      return snapped < value ? snapped : sliderValue(value - increment, min, max, increment);
    }
    default: return undefined;
  }
}
