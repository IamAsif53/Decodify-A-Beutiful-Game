/**
 * Phone layout math shared by the touch pad, HUD, and menus.
 *
 * Pads are sized in the fixed 960×540 game world. When the canvas fills the
 * phone, thumb targets stay proportional to the stage instead of exploding
 * when the browser temporarily reports a tiny canvas.
 */

export const SHELL_EVENT = 'decodify-shell';

const SHORT_EDGE_MAX = 1100;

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

/** Fixed game-pixel sizes — independent of a broken CSS scale reading. */
const METRICS = {
  margin: 18,
  raise: 58,
  moveR: 48,
  jumpR: 58,
  flipR: 40,
  gap: 22,
  hitExtra: 10,
};

function isNativeShell(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as Window & { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return Boolean(cap?.isNativePlatform?.());
}

export function isTouchLayout(): boolean {
  if (typeof window === 'undefined') return false;
  if (isNativeShell()) return true;
  const shortEdge = Math.min(window.innerWidth, window.innerHeight);
  const coarse = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
  const touchPoints = typeof navigator !== 'undefined' ? navigator.maxTouchPoints : 0;
  const standalone =
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return ((coarse || touchPoints > 0) && shortEdge < SHORT_EDGE_MAX) || Boolean(standalone && shortEdge < SHORT_EDGE_MAX);
}

export function isPortraitPhone(): boolean {
  if (typeof window === 'undefined') return false;
  if (!isTouchLayout() && !isNativeShell()) return false;
  return window.innerHeight > window.innerWidth;
}

export function readSafeInsets(): SafeInsets {
  if (typeof document === 'undefined') return { left: 0, right: 0, top: 0, bottom: 0 };
  const probe = document.getElementById('safe-probe');
  if (!probe) return { left: 0, right: 0, top: 0, bottom: 0 };
  const style = getComputedStyle(probe);
  // Convert CSS inset px into game px using current display scale when known.
  return {
    left: parseFloat(style.paddingLeft) || 0,
    right: parseFloat(style.paddingRight) || 0,
    top: parseFloat(style.paddingTop) || 0,
    bottom: parseFloat(style.paddingBottom) || 0,
  };
}

function toGame(cssPx: number, displayScale: number): number {
  const scale = displayScale > 0 ? displayScale : 1;
  // Cap so a temporarily tiny canvas cannot inflate insets into the stage.
  return Math.min(48, cssPx * Math.min(scale, 1.6));
}

export function computeTouchPads(
  gameWidth: number,
  gameHeight: number,
  displayScale: number,
  safe: SafeInsets,
): TouchPads {
  const moveR = METRICS.moveR;
  const jumpR = METRICS.jumpR;
  const flipR = METRICS.flipR;
  const gap = METRICS.gap;
  const margin = METRICS.margin;
  const leftInset = toGame(safe.left, displayScale);
  const rightInset = toGame(safe.right, displayScale);
  const bottomInset = toGame(safe.bottom, displayScale);
  const base = gameHeight - bottomInset - margin - METRICS.raise;

  const left: Pad = { x: leftInset + margin + moveR, y: base - moveR, r: moveR };
  const right: Pad = { x: left.x + moveR * 2 + gap, y: left.y, r: moveR };
  const jump: Pad = { x: gameWidth - rightInset - margin - jumpR, y: base - jumpR, r: jumpR };
  const flip: Pad = { x: jump.x - jumpR - gap - flipR, y: base - flipR, r: flipR };

  const top = Math.min(left.y - left.r, right.y - right.r, jump.y - jump.r, flip.y - flip.r);
  return { left, right, jump, flip, clearance: gameHeight - top + 12 };
}

export function touchHitExtra(): number {
  return METRICS.hitExtra;
}

export function thumbButtonSize(_displayScale?: number): { width: number; height: number } {
  return { width: 280, height: 56 };
}

/** Game-pixel gap between a thumb button and the screen edge. */
export function thumbMargin(_displayScale?: number): number {
  return 28;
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
