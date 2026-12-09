import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { Button } from '@/ui/Button';
import { isTouchLayout, thumbButtonSize } from '@/ui/touchLayout';
import { input } from '@/systems/InputManager';
import { session } from '@/systems/session';

/** Pause overlay. Runs above the frozen game scene. */
export class PauseScene extends Phaser.Scene {
  private levelId = '1-1';

  constructor() {
    super(SCENES.PAUSE);
  }

  create(data: { levelId?: string }): void {
    this.levelId = data.levelId ?? '1-1';
    input.clearTransient();

    this.add
      .rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, 0x05080d, 0.72)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.overlay - 1);

    this.add
      .text(GAME.WIDTH / 2, 132, 'PAUSED', {
        fontFamily: GAME.PIXEL,
        fontSize: '34px',
        color: '#ffffff',
        stroke: '#0b1220',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    const touch = isTouchLayout();
    const size = touch ? thumbButtonSize(this.scale.displayScale.y) : { width: 280, height: 46 };
    const step = size.height + 16;
    const y0 = touch ? 214 : 232;
    new Button(this, GAME.WIDTH / 2, y0, 'Resume', {
      ...size,
      primary: true,
      onClick: () => this.resume(),
    }).setDepth(DEPTH.overlay);
    new Button(this, GAME.WIDTH / 2, y0 + step, 'Restart level', {
      ...size,
      onClick: () => this.restart(),
    }).setDepth(DEPTH.overlay);
    new Button(this, GAME.WIDTH / 2, y0 + step * 2, 'Quit to level select', {
      ...size,
      onClick: () => this.quit(),
    }).setDepth(DEPTH.overlay);

    if (!touch) {
      this.add
        .text(GAME.WIDTH / 2, 424, 'ESC / P  resume      R  restart      Q  quit', {
          fontFamily: GAME.TERM,
          fontSize: '20px',
          color: '#c9d6e8',
        })
        .setOrigin(0.5)
        .setDepth(DEPTH.overlay);
    }

    this.input.keyboard?.on('keydown-ESC', () => this.resume());
    this.input.keyboard?.on('keydown-P', () => this.resume());
    this.input.keyboard?.on('keydown-R', () => this.restart());
    this.input.keyboard?.on('keydown-Q', () => this.quit());
  }

  private resume(): void {
    this.scene.resume(SCENES.GAME);
    this.scene.stop();
  }

  private restart(): void {
    session.restartLevel();
    const manager = this.scene.manager;
    manager.stop(SCENES.PAUSE);
    manager.stop(SCENES.HUD);
    manager.stop(SCENES.GAME);
    manager.start(SCENES.GAME, { levelId: this.levelId });
  }

  private quit(): void {
    const manager = this.scene.manager;
    manager.stop(SCENES.PAUSE);
    manager.stop(SCENES.HUD);
    manager.stop(SCENES.GAME);
    manager.start(SCENES.LEVEL_SELECT);
  }
}
