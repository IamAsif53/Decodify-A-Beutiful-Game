import { describe, expect, it } from 'vitest';
import {
  canSpell,
  missingLetters,
  normalizeLetter,
  normalizeWord,
  slotStates,
} from '@/systems/cipher';

describe('normalizeLetter', () => {
  it('uppercases a single letter', () => {
    expect(normalizeLetter('p')).toBe('P');
    expect(normalizeLetter('Z')).toBe('Z');
  });
  it('rejects everything else', () => {
    for (const bad of ['', 'ab', '1', '-', ' ', 'é', null, undefined, 5, {}]) {
      expect(normalizeLetter(bad)).toBeNull();
    }
  });
});

describe('normalizeWord', () => {
  it('uppercases 1-12 letters', () => {
    expect(normalizeWord('ping')).toBe('PING');
    expect(normalizeWord('a')).toBe('A');
    expect(normalizeWord('abcdefghijkl')).toBe('ABCDEFGHIJKL');
  });
  it('rejects empty, too long, non-letters and non-strings', () => {
    for (const bad of ['', 'abcdefghijklm', 'pi ng', 'p1ng', 'café', null, 42, undefined]) {
      expect(normalizeWord(bad)).toBeNull();
    }
  });
});

describe('canSpell', () => {
  it('spells PING from G N I P', () => {
    expect(canSpell(['G', 'N', 'I', 'P'], 'PING')).toBe(true);
  });
  it('fails when a letter is missing', () => {
    expect(canSpell(['P', 'I', 'N'], 'PING')).toBe(false);
  });
  it('needs two D and two E for DECODE', () => {
    expect(canSpell(['D', 'E', 'C', 'O', 'D', 'E'], 'DECODE')).toBe(true);
    expect(canSpell(['D', 'E', 'C', 'O', 'E'], 'DECODE')).toBe(false);
  });
  it('ignores order and extra letters', () => {
    expect(canSpell(['X', 'G', 'N', 'Q', 'I', 'P'], 'PING')).toBe(true);
  });
  it('does not consume letters between calls', () => {
    const letters = ['P', 'I', 'N', 'G'];
    expect(canSpell(letters, 'PING')).toBe(true);
    expect(canSpell(letters, 'PIG')).toBe(true);
    expect(letters).toEqual(['P', 'I', 'N', 'G']);
  });
});

describe('missingLetters', () => {
  it('lists what is still needed in word order', () => {
    expect(missingLetters(['I'], 'PING')).toEqual(['P', 'N', 'G']);
  });
  it('keeps multiplicity', () => {
    expect(missingLetters(['D', 'E'], 'DECODE')).toEqual(['C', 'O', 'D', 'E']);
    expect(missingLetters(['D', 'E', 'C', 'O', 'D', 'E'], 'DECODE')).toEqual([]);
  });
});

describe('slotStates', () => {
  it('marks covered positions', () => {
    expect(slotStates(['D', 'E'], 'DECODE')).toEqual([true, true, false, false, false, false]);
  });
});
