export function normalizeText(s: string) {
  return (s || "")
    .toLowerCase()
    .replace(/\r/g, "")
    .replace(/[“”]/g, '"')
    .replace(/[’]/g, "'")
    .replace(/[^a-z0-9+.#\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function uniq<T>(arr: T[]) {
  return Array.from(new Set(arr));
}