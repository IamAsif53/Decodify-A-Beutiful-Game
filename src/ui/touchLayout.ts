/**
 * Phone layout math shared by the touch pad, HUD, and menus.
 *
 * The world stays 960×540. Buttons are sized in CSS pixels, then converted
 * with Phaser's displayScale (game pixels per CSS pixel) so a thumb target
 * stays about the same physical size on a small phone and a large one.
 */

export const SHELL_EVENT = 'decodify-shell';

const SHORT_EDGE_MAX = 900;

export interface SafeInsets {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface Pad {
  x: number;
  y: number;
  r: number;
}

export interface TouchPads {
  left: Pad;
  right: Pad;
  jump: Pad;
  flip: Pad;
  /** Game pixels from the bottom of the canvas to just above the controls. */
  clearance: number;
}

const METRICS = {
  margin: 16,
  /** Extra lift so the pad sits above the courier standing on the floor. */
  raise: 72,
  move: 68,
  jump: 84,
  flip: 56,
  gap: 18,
};

export function isTouchLayout(): boolean {
  if (typeof window === 'undefined') return false;
  const shortEdge = Math.min(window.innerWidth, window.innerHeight);
  const coarse = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
  const touchPoints = typeof navigator !== 'undefined' ? navigator.maxTouchPoints : 0;
  return (coarse || touchPoints > 0) && shortEdge < SHORT_EDGE_MAX;
}

export function isPortraitPhone(): boolean {
  if (typeof window === 'undefined') return false;
  return isTouchLayout() && window.innerHeight > window.innerWidth;
}

export function readSafeInsets(): SafeInsets {
  if (typeof document === 'undefined') return { left: 0, right: 0, top: 0, bottom: 0 };
  const probe = document.getElementById('safe-probe');
  if (!probe) return { left: 0, right: 0, top: 0, bottom: 0 };
  const style = getComputedStyle(probe);
  return {
    left: parseFloat(style.paddingLeft) || 0,
    right: parseFloat(style.paddingRight) || 0,
    top: parseFloat(style.paddingTop) || 0,
    bottom: parseFloat(style.paddingBottom) || 0,
  };
}

export function computeTouchPads(
  gameWidth: number,
  gameHeight: number,
  displayScale: number,
  safe: SafeInsets,
): TouchPads {
  const scale = displayScale > 0 ? displayScale : 1;
  const g = (css: number) => css * scale;
  const moveR = g(METRICS.move / 2);
  const jumpR = g(METRICS.jump / 2);
  const flipR = g(METRICS.flip / 2);
  const gap = g(METRICS.gap);
  const margin = g(METRICS.margin);
  const base = gameHeight - g(safe.bottom) - margin - g(METRICS.raise);

  const left: Pad = { x: g(safe.left) + margin + moveR, y: base - moveR, r: moveR };
  const right: Pad = { x: left.x + moveR * 2 + gap, y: left.y, r: moveR };
  const jump: Pad = { x: gameWidth - g(safe.right) - margin - jumpR, y: base - jumpR, r: jumpR };
  const flip: Pad = { x: jump.x - jumpR - gap - flipR, y: base - flipR, r: flipR };

  const top = Math.min(left.y - left.r, right.y - right.r, jump.y - jump.r, flip.y - flip.r);
  return { left, right, jump, flip, clearance: gameHeight - top + g(10) };
}

export function thumbButtonSize(displayScale: number): { width: number; height: number } {
  const scale = displayScale > 0 ? displayScale : 1;
  return {
    width: Math.round(Math.min(420, Math.max(240, 220 * scale))),
    height: Math.round(Math.min(96, Math.max(48, 48 * scale))),
  };
}

/** Centers of two side-by-side menu buttons. */
/** Game-pixel gap between a thumb button and the screen edge. */
export function thumbMargin(displayScale: number): number {
  const scale = displayScale > 0 ? displayScale : 1;
  return Math.round(28 * scale);
}

export function menuPair(
  gameWidth: number,
  buttonWidth: number,
  gap = 20,
): { leftX: number; rightX: number } {
  const total = buttonWidth * 2 + gap;
  const leftX = gameWidth / 2 - total / 2 + buttonWidth / 2;
  return { leftX, rightX: leftX + buttonWidth + gap };
}
