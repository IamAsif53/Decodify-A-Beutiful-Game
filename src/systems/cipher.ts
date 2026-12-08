/**
 * Cipher helpers: letters collected in a level spell a word to open a gate.
 *
 * Pure functions, no Phaser, no `@/` imports: the level validator
 * (`scripts/validate-levels.ts`) runs outside Vite and imports this file.
 */

/** A single A-Z letter, uppercased, or null. */
export function normalizeLetter(s: unknown): string | null {
  if (typeof s !== 'string') return null;
  const upper = s.trim().toUpperCase();
  return /^[A-Z]$/.test(upper) ? upper : null;
}

/** 1-12 letters A-Z, uppercased, or null. */
export function normalizeWord(s: unknown): string | null {
  if (typeof s !== 'string') return null;
  const upper = s.trim().toUpperCase();
  return /^[A-Z]{1,12}$/.test(upper) ? upper : null;
}

function counts(letters: readonly string[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const raw of letters) {
    const letter = normalizeLetter(raw);
    if (letter) map.set(letter, (map.get(letter) ?? 0) + 1);
  }
  return map;
}

/**
 * Can `word` be spelled from `letters`? Order does not matter. Letters are
 * not consumed, so one collected set can open several gates. Repeated letters
 * need repeated pickups (DECODE needs two D and two E).
 */
export function canSpell(letters: readonly string[], word: string): boolean {
  return missingLetters(letters, word).length === 0;
}

/** Letters still needed to spell `word` (with multiplicity), in word order. */
export function missingLetters(letters: readonly string[], word: string): string[] {
  const have = counts(letters);
  const missing: string[] = [];
  for (const ch of word.toUpperCase()) {
    const left = have.get(ch) ?? 0;
    if (left > 0) have.set(ch, left - 1);
    else missing.push(ch);
  }
  return missing;
}

/** Per-slot flags: which positions of `word` are covered by `letters`. */
export function slotStates(letters: readonly string[], word: string): boolean[] {
  const have = counts(letters);
  return [...word.toUpperCase()].map((ch) => {
    const left = have.get(ch) ?? 0;
    if (left > 0) {
      have.set(ch, left - 1);
      return true;
    }
    return false;
  });
}
