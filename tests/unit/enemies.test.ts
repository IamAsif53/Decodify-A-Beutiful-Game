import { describe, expect, it } from 'vitest';
import { blinkTarget } from '@/systems/blink';
import { jamStrength } from '@/systems/channel';

const T = 32;
const FOOT = 480; // top of the floor row (row 15)

/** Build an isSolidAt from a set of solid "col,row" cells. */
const grid = (cells: string[]) => {
  const set = new Set(cells);
  return (px: number, py: number) => set.has(`${Math.floor(px / T)},${Math.floor(py / T)}`);
};
const floor = (from: number, to: number) => {
  const out: string[] = [];
  for (let c = from; c <= to; c++) out.push(`${c},15`);
  return out;
};

describe('blinkTarget', () => {
  const x = 10 * T + 16;

  it('blinks 2 tiles on a flat floor', () => {
    expect(blinkTarget(x, FOOT, 1, T, grid(floor(0, 30)))).toBe(x + 2 * T);
  });

  it('returns null when a wall is one tile ahead', () => {
    expect(blinkTarget(x, FOOT, 1, T, grid([...floor(0, 30), '11,14']))).toBeNull();
  });

  it('falls back to 1 tile when a wall is at +2', () => {
    expect(blinkTarget(x, FOOT, 1, T, grid([...floor(0, 30), '12,14']))).toBe(x + T);
  });

  it('falls back to 1 tile when there is a pit at +2', () => {
    expect(blinkTarget(x, FOOT, 1, T, grid([...floor(0, 11), ...floor(13, 30)]))).toBe(x + T);
  });

  it('returns null when there is a pit at +1 and +2', () => {
    expect(blinkTarget(x, FOOT, 1, T, grid(floor(0, 10)))).toBeNull();
  });

  it('does not blink through a wall to a valid tile beyond it', () => {
    expect(blinkTarget(x, FOOT, 1, T, grid([...floor(0, 30), '11,14']))).toBeNull();
  });

  it('mirrors for dir -1', () => {
    const solid = grid(floor(0, 30));
    expect(blinkTarget(x, FOOT, -1, T, solid)).toBe(x - 2 * T);
    expect(blinkTarget(x, FOOT, -1, T, grid([...floor(0, 30), '8,14']))).toBe(x - T);
    expect(blinkTarget(x, FOOT, -1, T, grid([...floor(0, 30), '9,14']))).toBeNull();
    expect(blinkTarget(x, FOOT, -1, T, grid(floor(10, 30)))).toBeNull();
  });
});

describe('jamStrength', () => {
  it('is 1 at distance 0', () => expect(jamStrength(0, 128)).toBe(1));
  it('is linear', () => expect(jamStrength(64, 128)).toBe(0.5));
  it('is 0 at and beyond the radius', () => {
    expect(jamStrength(128, 128)).toBe(0);
    expect(jamStrength(500, 128)).toBe(0);
  });
  it('clamps negative distance to 1', () => expect(jamStrength(-20, 128)).toBe(1));
});
