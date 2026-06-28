export const QUALITY = Object.freeze({
  forgot: 1,
  fuzzy: 3,
  know: 4,
  instant: 5,
});

export function nextIntervalDays(previousInterval = 0, ease = 2.35, quality = QUALITY.know) {
  if (quality <= QUALITY.fuzzy) return 1;
  if (previousInterval <= 0) return 1;
  return Math.max(1, Math.round(previousInterval * Math.max(1.3, ease)));
}
