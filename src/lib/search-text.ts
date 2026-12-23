// Shared helpers for free-text search across list pages.
//
// normalizeSearch() lowercases, strips diacritics, and collapses
// common separator punctuation (hyphens, apostrophes, periods) to
// spaces. This lets a query like "shen orr" match "Shen-Orr" and
// "malecka" match "Małecka‐Massalska".
//
// matchesTokens() is the standard per-item filter: every whitespace-
// separated query token must appear in the haystack.

export function normalizeSearch(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    // Strip combining diacritical marks (U+0300–U+036F).
    .replace(/[̀-ͯ]/g, "")
    // All Unicode punctuation (hyphens, dashes, apostrophe variants,
    // period, comma, underscore, etc.) → space, so "Shen-Orr" ≈ "shen orr".
    .replace(/\p{P}+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function matchesTokens(haystack: string, tokens: string[]): boolean {
  for (const t of tokens) {
    if (!haystack.includes(t)) return false;
  }
  return true;
}

export function tokenize(query: string): string[] {
  const n = normalizeSearch(query);
  return n ? n.split(" ").filter(Boolean) : [];
}
