import { afterEach, describe, expect, it } from 'vitest';
import { bus } from '@/core/EventBus';
import { session } from '@/systems/session';

afterEach(() => {
  session.reset();
  bus.clear();
});

describe('session', () => {
  it('enterLevel with the same id keeps deaths but clears glyphs', () => {
    session.enterLevel('2-1');
    session.addGlyph('P');
    session.recordDeath();
    session.enterLevel('2-1');
    expect(session.deaths).toBe(1);
    expect(session.glyphs).toEqual([]);
  });

  it('a new level id resets deaths', () => {
    session.enterLevel('2-1');
    session.recordDeath();
    session.recordDeath();
    session.enterLevel('2-2');
    expect(session.levelId).toBe('2-2');
    expect(session.deaths).toBe(0);
  });

  it('recordDeath increments and returns the count', () => {
    expect(session.recordDeath()).toBe(1);
    expect(session.recordDeath()).toBe(2);
  });

  it('addGlyph appends and emits glyphs:changed with a copy', () => {
    const seen: string[][] = [];
    bus.on('glyphs:changed', ({ glyphs }) => seen.push(glyphs));
    session.addGlyph('P');
    session.addGlyph('I');
    expect(session.glyphs).toEqual(['P', 'I']);
    expect(seen).toEqual([['P'], ['P', 'I']]);
    seen[0].push('X');
    expect(session.glyphs).toEqual(['P', 'I']);
  });

  it('reset clears everything', () => {
    session.enterLevel('2-1');
    session.addGlyph('P');
    session.recordDeath();
    session.reset();
    expect(session.levelId).toBe('');
    expect(session.glyphs).toEqual([]);
    expect(session.deaths).toBe(0);
  });
});
