export function badgeText(count, max, showZero, dot) {
  if (dot) return '';
  if (!Number.isFinite(count) || count < 0 || (count === 0 && !showZero)) return null;
  return Number.isFinite(max) && max > 0 && count > max ? `${max}+` : String(count);
}
