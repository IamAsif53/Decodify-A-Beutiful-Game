import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import type { GameScene } from '@/scenes/GameScene';

export const GLYPH_TEX = 'glyph-frame';
const SIZE = 26;

/** Dark rounded square with a 2 px neon border, drawn once. */
function ensureGlyphTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists(GLYPH_TEX)) return;
  const texture = scene.textures.createCanvas(GLYPH_TEX, SIZE, SIZE);
  if (!texture) return;
  const ctx = texture.getContext();
  const r = 5;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.arcTo(SIZE, 0, SIZE, SIZE, r);
  ctx.arcTo(SIZE, SIZE, 0, SIZE, r);
  ctx.arcTo(0, SIZE, 0, 0, r);
  ctx.arcTo(0, 0, SIZE, 0, r);
  ctx.closePath();
  ctx.fillStyle = '#120a24';
  ctx.fill();
  ctx.strokeStyle = '#19e3d0';
  ctx.lineWidth = 2;
  ctx.save();
  ctx.clip();
  ctx.stroke();
  ctx.restore();
  texture.refresh();
}

/**
 * A floating letter. Collecting it adds the letter to the session; a cipher
 * gate opens when the collected letters spell its word.
 *
 * JSON: `{ "type": "glyph", "x": 10, "y": 9, "letter": "P" }`
 */
export class Glyph extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.Body;

  readonly letter: string;
  collected = false;
  private label: Phaser.GameObjects.Text;

  constructor(scene: GameScene, x: number, y: number, letter: string) {
    ensureGlyphTexture(scene);
    super(scene, x, y, GLYPH_TEX);
    this.letter = letter;
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(DEPTH.items);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);

    this.label = scene.add
      .text(x, y + 1, letter, {
        fontFamily: GAME.PIXEL,
        fontSize: '12px',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.items + 1);

    scene.groups.glyphs.add(this);

    scene.tweens.add({
      targets: this,
      y: y - 4,
      duration: 750,
      delay: Math.random() * 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      onUpdate: () => this.label.setPosition(this.x, this.y + 1),
    });

    this.once(Phaser.GameObjects.Events.DESTROY, () => this.label.destroy());
  }

  collect(): boolean {
    if (this.collected) return false;
    this.collected = true;
    this.body.enable = false;
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.add({
      targets: [this, this.label],
      y: '-=18',
      alpha: 0,
      scale: 1.6,
      duration: 220,
      onComplete: () => this.destroy(),
    });
    return true;
  }
}
