import { describe, expect, it } from 'vitest';
import { input } from '@/systems/InputManager';
import { computeTouchPads, menuPair } from '@/ui/touchLayout';

describe('computeTouchPads', () => {
  it('keeps move on the left, jump on the right, and a gap between them', () => {
    const pads = computeTouchPads(960, 540, 1.4, { left: 0, right: 0, top: 0, bottom: 0 });
    expect(pads.left.r).toBe(48);
    expect(pads.jump.r).toBe(58);
    expect(pads.left.x).toBeLessThan(pads.right.x);
    expect(pads.flip.x).toBeLessThan(pads.jump.x);
    expect(pads.jump.x).toBeGreaterThan(700);
    expect(pads.right.x + pads.right.r).toBeLessThan(pads.flip.x - pads.flip.r);
    expect(pads.clearance).toBeGreaterThan(pads.jump.r);
    expect(pads.jump.y - pads.jump.r).toBeGreaterThan(200);
  });

  it('does not inflate buttons when displayScale is huge', () => {
    const tiny = computeTouchPads(960, 540, 4, { left: 0, right: 0, top: 0, bottom: 0 });
    const normal = computeTouchPads(960, 540, 1.2, { left: 0, right: 0, top: 0, bottom: 0 });
    expect(tiny.left.r).toBe(normal.left.r);
    expect(tiny.jump.r).toBe(normal.jump.r);
  });
});

describe('menuPair', () => {
  it('centers two buttons', () => {
    const pair = menuPair(960, 220, 20);
    expect(pair.leftX).toBeLessThan(480);
    expect(pair.rightX).toBeGreaterThan(480);
    expect(pair.rightX - pair.leftX).toBe(240);
  });
});

describe('input block', () => {
  it('ignores touch while play is blocked', () => {
    input.setBlocked(false);
    input.setTouch('left', false);
    input.setTouch('right', false);
    input.setTouch('jump', false);
    input.setBlocked(true);
    input.setTouch('right', true);
    input.setTouch('jump', true);
    expect(input.right).toBe(false);
    expect(input.jumpHeld).toBe(false);
    expect(input.consumeJump()).toBe(false);
    input.setBlocked(false);
    input.setTouch('left', true);
    expect(input.left).toBe(true);
    input.setTouch('left', false);
    input.setTouch('jump', false);
  });
});
