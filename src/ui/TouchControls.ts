import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { bus } from '@/core/EventBus';
import { input } from '@/systems/InputManager';
import {
  computeTouchPads,
  readSafeInsets,
  SHELL_EVENT,
  touchHitExtra,
  type Pad,
} from '@/ui/touchLayout';

type Action = 'left' | 'right' | 'jump' | 'flip';

interface PadButton {
  action: Action;
  hit: Phaser.GameObjects.Arc;
  visual: Phaser.GameObjects.Arc;
  label: Phaser.GameObjects.Text;
  finger: number | null;
}

/**
 * On-screen pad for touch play. Holds stay down until that finger lifts,
 * even if it slides off the circle, so a jump is not cut short.
 */
export class TouchControls {
  private buttons: PadButton[] = [];
  private onShell = (): void => this.releaseAll();
  private onTouchEnd = (event: TouchEvent): void => {
    for (let i = 0; i < event.changedTouches.length; i += 1) {
      this.releaseFinger(event.changedTouches[i]!.identifier);
    }
  };

  constructor(private scene: Phaser.Scene) {
    if (scene.input.manager.pointersTotal < 4) scene.input.addPointer(3);

    this.buttons = [
      this.makeButton('left', '◀'),
      this.makeButton('right', '▶'),
      this.makeButton('jump', '▲'),
      this.makeButton('flip', 'CH'),
    ];
    this.layout();

    window.addEventListener(SHELL_EVENT, this.onShell);
    window.addEventListener('blur', this.onShell);
    window.addEventListener('touchend', this.onTouchEnd);
    window.addEventListener('touchcancel', this.onTouchEnd);
    scene.game.events.on(Phaser.Core.Events.HIDDEN, this.onShell);
    scene.input.on('gameout', this.onShell);
  }

  layout(): void {
    const scale = this.scene.scale.displayScale.x || 1;
    const pads = computeTouchPads(GAME.WIDTH, GAME.HEIGHT, scale, readSafeInsets());
    const byAction: Record<Action, Pad> = {
      left: pads.left,
      right: pads.right,
      jump: pads.jump,
      flip: pads.flip,
    };
    for (const button of this.buttons) {
      const pad = byAction[button.action];
      const hitR = pad.r + touchHitExtra();
      button.hit.setPosition(pad.x, pad.y).setRadius(hitR);
      button.visual.setPosition(pad.x, pad.y).setRadius(pad.r);
      button.label.setPosition(pad.x, pad.y);
      const font = button.action === 'flip' ? Math.round(pad.r * 0.55) : Math.round(pad.r * 0.7);
      button.label.setFontSize(font);
    }
  }

  destroy(): void {
    this.releaseAll();
    window.removeEventListener(SHELL_EVENT, this.onShell);
    window.removeEventListener('blur', this.onShell);
    window.removeEventListener('touchend', this.onTouchEnd);
    window.removeEventListener('touchcancel', this.onTouchEnd);
    this.scene.game.events.off(Phaser.Core.Events.HIDDEN, this.onShell);
    this.scene.input.off('gameout', this.onShell);
    for (const button of this.buttons) {
      button.hit.destroy();
      button.visual.destroy();
      button.label.destroy();
    }
    this.buttons = [];
  }

  private makeButton(action: Action, glyph: string): PadButton {
    const isFlip = action === 'flip';
    const accent = isFlip ? 0xff3d8b : 0xffffff;
    const hit = this.scene.add
      .circle(0, 0, 8, 0xffffff, 0.01)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud + 5)
      .setInteractive();
    const visual = this.scene.add
      .circle(0, 0, 8, accent, isFlip ? 0.22 : 0.16)
      .setStrokeStyle(3, accent, isFlip ? 0.85 : 0.45)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud + 6);
    const label = this.scene.add
      .text(0, 0, glyph, { fontFamily: GAME.FONT, fontSize: '22px', color: '#ffffff' })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud + 7);

    const button: PadButton = { action, hit, visual, label, finger: null };

    const down = (pointer: Phaser.Input.Pointer) => {
      if (button.finger !== null) return;
      button.finger = pointer.identifier;
      this.apply(button, true);
    };
    const up = (pointer: Phaser.Input.Pointer) => {
      if (button.finger !== pointer.identifier) return;
      button.finger = null;
      this.apply(button, false);
    };

    hit.on('pointerdown', down);
    hit.on('pointerup', up);
    hit.on('pointerupoutside', up);
    return button;
  }

  private apply(button: PadButton, down: boolean): void {
    const accent = button.action === 'flip' ? 0xff3d8b : 0xffffff;
    if (button.action === 'flip') {
      if (down) bus.emit('input:flip', {});
    } else {
      input.setTouch(button.action, down);
    }
    button.visual.setFillStyle(accent, down ? 0.4 : button.action === 'flip' ? 0.22 : 0.16);
  }

  private releaseFinger(identifier: number): void {
    for (const button of this.buttons) {
      if (button.finger !== identifier) continue;
      button.finger = null;
      this.apply(button, false);
    }
  }

  private releaseAll(): void {
    for (const button of this.buttons) {
      button.finger = null;
      this.apply(button, false);
    }
    input.setTouch('left', false);
    input.setTouch('right', false);
    input.setTouch('jump', false);
  }
}
