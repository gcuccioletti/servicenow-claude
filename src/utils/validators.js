export function requireString(value, fieldName) {
  if (!value || typeof value !== "string" || !value.trim()) {
    throw new Error(`${fieldName} is required`);
  }
}

export function clampLimit(limit, min = 1, max = 20, fallback = 5) {
  const parsed = Number(limit);
  if (Number.isNaN(parsed)) return fallback;
  return Math.max(min, Math.min(max, parsed));
}