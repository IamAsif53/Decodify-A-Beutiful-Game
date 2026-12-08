import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALL_AUDIO_KEYS, MUSIC_KEYS, musicForTheme } from '../../src/core/audioMap';

describe('audio map', () => {
  it('gives every level theme its own music, separate from the menu loop', () => {
    expect(musicForTheme('lcd')).toBe('music_lcd');
    expect(musicForTheme('neon')).toBe('music_neon');
    expect(musicForTheme('glitch')).toBe('music_glitch');
    expect(musicForTheme('meadow')).toBe('music_meadow');
    expect(musicForTheme('dusk')).toBe('music_dusk');
    const levelThemes = ['meadow', 'dusk', 'lcd', 'neon', 'glitch'];
    const tracks = levelThemes.map((t) => musicForTheme(t));
    expect(new Set(tracks).size).toBe(levelThemes.length);
    expect(tracks).not.toContain('music_menu');
    expect(musicForTheme(undefined)).toBe('music_menu');
    expect(MUSIC_KEYS).toContain(musicForTheme('anything'));
  });

  it('has a file in public/audio for every key', () => {
    const missing = ALL_AUDIO_KEYS.filter(
      (key) => !existsSync(resolve(__dirname, '../../public/audio', `${key}.ogg`)),
    );
    expect(missing).toEqual([]);
  });
});
