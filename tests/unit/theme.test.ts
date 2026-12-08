import { describe, expect, it } from 'vitest';
import { CHANNELS, THEMES, resolveTheme } from '@/config/theme';
import type { ThemeName } from '@/types';

const names = Object.keys(THEMES) as ThemeName[];

describe('themes', () => {
  it('resolves every theme key to its own theme', () => {
    for (const name of names) expect(resolveTheme(name)).toBe(THEMES[name]);
  });

  it('falls back to meadow for unknown or missing names', () => {
    expect(resolveTheme('nope')).toBe(THEMES.meadow);
    expect(resolveTheme(undefined)).toBe(THEMES.meadow);
  });

  it.each(['lcd', 'neon', 'glitch'] as const)(
    '%s has a backdrop style and tile palette',
    (name) => {
      const theme = THEMES[name];
      expect(theme.style).toBe(name);
      expect(typeof theme.tile?.top).toBe('number');
      expect(typeof theme.tile?.fill).toBe('number');
      expect(typeof theme.tile?.edge).toBe('number');
    },
  );
});

describe('channels', () => {
  it('has an entry for every theme', () => {
    expect(Object.keys(CHANNELS).sort()).toEqual([...names].sort());
  });

  it('formats accentCss as the accent colour in hex', () => {
    for (const name of names) {
      const { accent, accentCss } = CHANNELS[name];
      expect(accentCss).toMatch(/^#[0-9a-f]{6}$/i);
      expect(accentCss.toLowerCase()).toBe(`#${accent.toString(16).padStart(6, '0')}`);
    }
  });
});
