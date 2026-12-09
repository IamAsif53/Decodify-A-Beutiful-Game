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
  visual: Phaser.GameObjects.Arc;
  label: Phaser.GameObjects.Text;
  x: number;
  y: number;
  r: number;
  down: boolean;
}

/**
 * On-screen pad for touch play.
 *
 * Pointers are polled every frame against circle bounds. That avoids Phaser
 * hit-area bugs after resizing Arcs, which made the visible buttons ignore taps
 * on Android WebView / Capacitor.
 */
export class TouchControls {
  private buttons: PadButton[] = [];
  private flipPointerIds = new Set<number>();
  private onShell = (): void => this.releaseAll();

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
    scene.game.events.on(Phaser.Core.Events.HIDDEN, this.onShell);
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
      button.x = pad.x;
      button.y = pad.y;
      button.r = pad.r + touchHitExtra();
      button.visual.setPosition(pad.x, pad.y).setRadius(pad.r);
      button.label.setPosition(pad.x, pad.y);
      const font = button.action === 'flip' ? Math.round(pad.r * 0.55) : Math.round(pad.r * 0.72);
      button.label.setFontSize(Math.max(12, font));
    }
  }

  /** Call from HudScene.update so holds stay in sync with real fingers. */
  update(): void {
    const pressed = { left: false, right: false, jump: false, flip: false };
    const activeFlipIds = new Set<number>();

    for (const pointer of this.scene.input.manager.pointers) {
      if (!pointer.active || !pointer.isDown) continue;
      // Phaser mouse pointer is id 0; still allow it for desktop testing.
      const x = pointer.x;
      const y = pointer.y;
      for (const button of this.buttons) {
        const dx = x - button.x;
        const dy = y - button.y;
        if (dx * dx + dy * dy > button.r * button.r) continue;
        if (button.action === 'flip') {
          pressed.flip = true;
          activeFlipIds.add(pointer.id);
        } else {
          pressed[button.action] = true;
        }
      }
    }

    this.setHeld(this.buttons.find((b) => b.action === 'left')!, pressed.left);
    this.setHeld(this.buttons.find((b) => b.action === 'right')!, pressed.right);
    this.setHeld(this.buttons.find((b) => b.action === 'jump')!, pressed.jump);

    const flipBtn = this.buttons.find((b) => b.action === 'flip')!;
    // One flip per finger press: fire when a new pointer first enters the pad.
    let flipEdge = false;
    for (const id of activeFlipIds) {
      if (!this.flipPointerIds.has(id)) flipEdge = true;
    }
    this.flipPointerIds = activeFlipIds;
    if (flipEdge) bus.emit('input:flip', {});
    this.paint(flipBtn, pressed.flip);
  }

  destroy(): void {
    this.releaseAll();
    window.removeEventListener(SHELL_EVENT, this.onShell);
    window.removeEventListener('blur', this.onShell);
    this.scene.game.events.off(Phaser.Core.Events.HIDDEN, this.onShell);
    for (const button of this.buttons) {
      button.visual.destroy();
      button.label.destroy();
    }
    this.buttons = [];
  }

  private makeButton(action: Action, glyph: string): PadButton {
    const isFlip = action === 'flip';
    const accent = isFlip ? 0xff3d8b : 0xffffff;
    const visual = this.scene.add
      .circle(0, 0, 8, accent, isFlip ? 0.28 : 0.2)
      .setStrokeStyle(2, accent, isFlip ? 0.9 : 0.55)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud + 6)
      .setAlpha(0.95);
    const label = this.scene.add
      .text(0, 0, glyph, { fontFamily: GAME.FONT, fontSize: '18px', color: '#ffffff' })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud + 7);

    return { action, visual, label, x: 0, y: 0, r: 8, down: false };
  }

  private setHeld(button: PadButton, down: boolean): void {
    if (button.down === down) {
      this.paint(button, down);
      return;
    }
    button.down = down;
    if (button.action !== 'flip') input.setTouch(button.action, down);
    this.paint(button, down);
  }

  private paint(button: PadButton, down: boolean): void {
    const accent = button.action === 'flip' ? 0xff3d8b : 0xffffff;
    button.visual.setFillStyle(accent, down ? 0.5 : button.action === 'flip' ? 0.28 : 0.2);
  }

  private releaseAll(): void {
    this.flipPointerIds.clear();
    for (const button of this.buttons) {
      button.down = false;
      this.paint(button, false);
    }
    input.setTouch('left', false);
    input.setTouch('right', false);
    input.setTouch('jump', false);
  }
}
