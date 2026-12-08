import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import type { Rect } from '@/systems/channel';
import type { GameScene } from '@/scenes/GameScene';
import type { Band } from '@/types';

export const BAND_COLOR: Record<Band, number> = { A: 0xff3d8b, B: 0x19e3d0 };

/**
 * A block that is solid only while its colour band is active.
 *
 * JSON: `{ "type": "block.band", "x": 20, "y": 12, "band": "A", "w": 3, "h": 1 }`
 * (x, y) is the TOP-LEFT tile. The physics body is always present; the scene's
 * collider uses a process callback to ignore inactive blocks.
 */
export class BandBlock extends Phaser.GameObjects.Rectangle {
  readonly band: Band;
  /** Top-left pixel rect, for the flip anti-crush check. */
  readonly rect: Rect;

  private art: Phaser.GameObjects.Graphics;
  private fade = { t: 0 };
  private lit = false;

  constructor(scene: GameScene, left: number, top: number, w: number, h: number, band: Band) {
    super(scene, left + w / 2, top + h / 2, w, h, 0x000000, 0);
    this.band = band;
    this.rect = { x: left, y: top, w, h };
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    scene.groups.bands.add(this);
    this.setDepth(DEPTH.platforms);

    this.art = scene.add.graphics().setDepth(DEPTH.platforms);
    this.once(Phaser.GameObjects.Events.DESTROY, () => this.art.destroy());
    this.draw(0);
  }

  /** Quick visual switch between solid and ghost. */
  setBandActive(active: boolean, instant = false): void {
    if (instant) {
      this.lit = active;
      this.fade.t = active ? 1 : 0;
      this.draw(this.fade.t);
      return;
    }
    if (this.lit === active) return;
    this.lit = active;
    this.scene.tweens.killTweensOf(this.fade);
    this.scene.tweens.add({
      targets: this.fade,
      t: active ? 1 : 0,
      duration: 120,
      onUpdate: () => this.draw(this.fade.t),
    });
  }

  private draw(t: number): void {
    const { x, y, w, h } = this.rect;
    const color = BAND_COLOR[this.band];
    const g = this.art;
    g.clear();
    g.fillStyle(color, 0.08 + 0.82 * t);
    g.fillRect(x, y, w, h);
    if (t > 0.05) {
      g.lineStyle(2, 0xffffff, 0.35 * t);
      const step = GAME.TILE_SIZE / 2;
      for (let d = step; d < w + h; d += step) {
        // 45 degree stripe clipped to the rectangle.
        const x1 = x + Math.min(d, w);
        const y1 = y + Math.max(0, d - w);
        const x2 = x + Math.max(0, d - h);
        const y2 = y + Math.min(d, h);
        g.lineBetween(x1, y1, x2, y2);
      }
    }
    g.lineStyle(2, color, 0.35 + 0.65 * t);
    g.strokeRect(x + 1, y + 1, w - 2, h - 2);
  }
}
