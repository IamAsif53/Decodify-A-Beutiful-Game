import type { Band } from '../types';

/**
 * Channel Flip rules. Pure logic, no Phaser, no `@/` imports.
 *
 * Exactly one colour band of channel blocks is solid at a time. Flipping is
 * refused while jammed, and when the player would be crushed inside a block
 * that is about to become solid.
 */

/** x,y = top-left corner in pixels. */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Strict overlap: rectangles that only touch along an edge do not overlap. */
export function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

export type FlipResult =
  | { ok: true; band: Band }
  | { ok: false; reason: 'jammed' | 'blocked' };

export class ChannelState {
  band: Band = 'A';
  jammed = false;

  reset(): void {
    this.band = 'A';
    this.jammed = false;
  }

  other(): Band {
    return this.band === 'A' ? 'B' : 'A';
  }

  tryFlip(player: Rect, blocks: readonly { band: Band; rect: Rect }[]): FlipResult {
    if (this.jammed) return { ok: false, reason: 'jammed' };
    const next = this.other();
    if (blocks.some((b) => b.band === next && rectsOverlap(player, b.rect))) {
      return { ok: false, reason: 'blocked' };
    }
    this.band = next;
    return { ok: true, band: next };
  }
}

export const channel = new ChannelState();

/**
 * How strongly a Static Jammer jams the channel: 1 on top of it, falling
 * linearly to 0 at `radiusPx`. Clamped to 0..1.
 */
export function jamStrength(distPx: number, radiusPx: number): number {
  if (!(radiusPx > 0)) return 0;
  return Math.min(1, Math.max(0, 1 - Math.max(0, distPx) / radiusPx));
}
