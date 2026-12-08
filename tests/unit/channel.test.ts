import { describe, expect, it } from 'vitest';
import { ChannelState, rectsOverlap, type Rect } from '@/systems/channel';

const r = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });

describe('rectsOverlap', () => {
  it('detects overlap', () => {
    expect(rectsOverlap(r(0, 0, 10, 10), r(5, 5, 10, 10))).toBe(true);
  });
  it('treats touching edges as not overlapping', () => {
    expect(rectsOverlap(r(0, 0, 10, 10), r(10, 0, 10, 10))).toBe(false);
    expect(rectsOverlap(r(0, 0, 10, 10), r(0, 10, 10, 10))).toBe(false);
  });
  it('is false for separate rects', () => {
    expect(rectsOverlap(r(0, 0, 10, 10), r(50, 50, 5, 5))).toBe(false);
  });
});

describe('ChannelState.tryFlip', () => {
  const player = r(100, 100, 20, 30);

  it('switches A -> B -> A', () => {
    const c = new ChannelState();
    expect(c.tryFlip(player, [])).toEqual({ ok: true, band: 'B' });
    expect(c.band).toBe('B');
    expect(c.tryFlip(player, [])).toEqual({ ok: true, band: 'A' });
    expect(c.band).toBe('A');
  });

  it('refuses while jammed and keeps the band', () => {
    const c = new ChannelState();
    c.jammed = true;
    expect(c.tryFlip(player, [])).toEqual({ ok: false, reason: 'jammed' });
    expect(c.band).toBe('A');
  });

  it('is blocked by an overlapping block of the other band', () => {
    const c = new ChannelState();
    const res = c.tryFlip(player, [{ band: 'B', rect: r(110, 110, 32, 32) }]);
    expect(res).toEqual({ ok: false, reason: 'blocked' });
    expect(c.band).toBe('A');
  });

  it('allows a flip when overlapping a same-band block', () => {
    const c = new ChannelState();
    const res = c.tryFlip(player, [{ band: 'A', rect: r(110, 110, 32, 32) }]);
    expect(res).toEqual({ ok: true, band: 'B' });
  });

  it('reset restores band A and clears the jam', () => {
    const c = new ChannelState();
    c.tryFlip(player, []);
    c.jammed = true;
    c.reset();
    expect(c.band).toBe('A');
    expect(c.jammed).toBe(false);
    expect(c.other()).toBe('B');
  });
});
