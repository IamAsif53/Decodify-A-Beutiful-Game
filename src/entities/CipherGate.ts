import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { bus } from '@/core/EventBus';
import { canSpell, slotStates } from '@/systems/cipher';
import { session } from '@/systems/session';
import type { GameScene } from '@/scenes/GameScene';

const LIT = '#19e3d0';
const DIM = '#4a3a6a';

/**
 * A gate that opens when the collected letters spell its word.
 *
 * JSON: `{ "type": "gate.cipher", "x": 30, "y": 14, "word": "PING", "h": 3 }`
 * (x, y) is the gate's BOTTOM tile; it grows upward `h` tiles.
 */
export class CipherGate extends Phaser.GameObjects.Container {
  readonly word: string;
  opened = false;

  private panel: Phaser.GameObjects.Graphics;
  private slots: Phaser.GameObjects.Text[] = [];
  private glow?: Phaser.Tweens.Tween;
  private collider: Phaser.GameObjects.Rectangle;
  private unsubscribe: () => void;
  private readonly widthPx: number;
  private readonly heightPx: number;

  constructor(scene: GameScene, cx: number, cy: number, word: string, tiles: number) {
    super(scene, cx, cy);
    const size = GAME.TILE_SIZE;
    this.word = word;
    this.widthPx = size;
    this.heightPx = tiles * size;
    scene.add.existing(this);
    this.setDepth(DEPTH.platforms);

    // Local origin: bottom-centre of the gate = (0, size / 2) from tile centre.
    const left = -size / 2;
    const top = size / 2 - this.heightPx;

    this.panel = scene.add.graphics();
    this.panel.fillStyle(0x120a24, 1);
    this.panel.fillRect(left, top, size, this.heightPx);
    this.panel.lineStyle(2, 0x2b1d4a, 1);
    this.panel.strokeRect(left + 1, top + 1, size - 2, this.heightPx - 2);
    this.panel.fillStyle(0xff3d8b, 1);
    for (const bx of [6, 15, 24]) {
      this.panel.fillRect(left + bx - 1, top + 3, 3, this.heightPx - 6);
    }
    this.add(this.panel);

    this.glow = scene.tweens.add({
      targets: this.panel,
      alpha: { from: 1, to: 0.6 },
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Static physics body over the whole gate.
    this.collider = scene.add.rectangle(cx, cy + size / 2 - this.heightPx / 2, size, this.heightPx, 0, 0);
    scene.physics.add.existing(this.collider, true);
    scene.groups.gates.add(this.collider);

    // Letter slots above the gate.
    const n = word.length;
    const step = 14;
    for (let i = 0; i < n; i++) {
      const slot = scene.add
        .text(cx + (i - (n - 1) / 2) * step, cy + size / 2 - this.heightPx - 12, word[i], {
          fontFamily: GAME.PIXEL,
          fontSize: '12px',
          color: DIM,
        })
        .setOrigin(0.5)
        .setDepth(DEPTH.platforms + 1);
      this.slots.push(slot);
    }

    this.unsubscribe = bus.on('glyphs:changed', () => this.refresh());
    this.once(Phaser.GameObjects.Events.DESTROY, () => this.cleanup());
    scene.events.once('shutdown', () => this.cleanup());

    // Spawned already-spellable (respawn from a checkpoint): start open.
    this.refresh(true);
  }

  private cleanup(): void {
    this.unsubscribe();
  }

  private refresh(instant = false): void {
    if (!this.scene || this.opened) return;
    const lit = slotStates(session.glyphs, this.word);
    this.slots.forEach((slot, i) => slot.setColor(lit[i] ? LIT : DIM));
    if (canSpell(session.glyphs, this.word)) this.open(instant);
  }

  private open(instant = false): void {
    if (this.opened) return;
    this.opened = true;
    this.unsubscribe();
    const scene = this.scene as GameScene;
    const size = GAME.TILE_SIZE;

    (this.collider.body as Phaser.Physics.Arcade.StaticBody).enable = false;
    this.glow?.remove();

    if (instant) {
      // No animation, sound, or `gate:opened` event: it was never closed.
      this.setVisible(false);
      this.slots.forEach((s) => s.destroy());
      this.slots = [];
      return;
    }

    scene.tweens.add({
      targets: this,
      y: this.y - size,
      alpha: 0,
      duration: 350,
      ease: 'Cubic.easeIn',
    });

    const topY = this.y + size / 2 - this.heightPx;
    scene.burst(this.x, topY + this.heightPx / 2, 0x19e3d0, 14);
    scene.cameras.main.shake(100, 0.004);
    scene.cameras.main.flash(120, 25, 227, 208, false);
    bus.emit('gate:opened', { word: this.word });

    const label = scene.add
      .text(this.x, topY - 30, `DECODED: ${this.word}`, {
        fontFamily: GAME.PIXEL,
        fontSize: '12px',
        color: LIT,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.effects);
    scene.tweens.add({
      targets: label,
      y: label.y - 36,
      alpha: 0,
      duration: 1400,
      delay: 300,
      onComplete: () => label.destroy(),
    });
    scene.tweens.add({
      targets: this.slots,
      alpha: 0,
      duration: 350,
      onComplete: () => this.slots.forEach((s) => s.destroy()),
    });
  }

  override destroy(fromScene?: boolean): void {
    this.cleanup();
    this.glow?.remove();
    this.slots.forEach((s) => s.destroy());
    this.collider?.destroy();
    super.destroy(fromScene);
  }
}
