import Phaser from 'phaser';
// Side-effect import: registers every entity type used by level JSON.
import '@/content';

import { GAME, SCENES } from '@/config/game';
import { TUNING } from '@/config/physics';
import { input } from '@/systems/InputManager';
import { isPortraitPhone, SHELL_EVENT } from '@/ui/touchLayout';
import { BootScene, PreloadScene, TitleScene } from '@/scenes/BootScene';
import { GameScene } from '@/scenes/GameScene';
import { HudScene } from '@/scenes/HudScene';
import { LevelSelectScene } from '@/scenes/LevelSelectScene';
import { PauseScene } from '@/scenes/PauseScene';
import { ResultScene } from '@/scenes/ResultScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME.WIDTH,
  height: GAME.HEIGHT,
  backgroundColor: '#0d1117',
  // Smooth scaling: the 960x540 canvas is stretched to the window, and nearest-
  // neighbour scaling made text and shapes look jagged at non-integer sizes.
  pixelArt: false,
  antialias: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  input: {
    activePointers: 4,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: TUNING.gravity },
      // Flip this to true to see every collision body. Very useful.
      debug: false,
    },
  },
  scene: [
    BootScene,
    PreloadScene,
    TitleScene,
    LevelSelectScene,
    GameScene,
    HudScene,
    PauseScene,
    ResultScene,
  ],
};

const game = new Phaser.Game(config);

let pausedForRotate = false;
let rotateLocked = false;

function syncShell(): void {
  const lock = isPortraitPhone();
  document.getElementById('rotate-overlay')?.classList.toggle('show', lock);
  document.getElementById('rotate-overlay')?.setAttribute('aria-hidden', lock ? 'false' : 'true');
  if (lock === rotateLocked) return;
  rotateLocked = lock;
  input.setBlocked(lock);
  window.dispatchEvent(new Event(SHELL_EVENT));
  if (lock) {
    if (game.scene.isActive(SCENES.GAME)) {
      game.scene.pause(SCENES.GAME);
      pausedForRotate = true;
    }
    return;
  }
  if (pausedForRotate) {
    pausedForRotate = false;
    if (game.scene.isPaused(SCENES.GAME) && !game.scene.isActive(SCENES.PAUSE)) {
      game.scene.resume(SCENES.GAME);
    }
  }
}

window.addEventListener('resize', syncShell);
window.addEventListener('orientationchange', syncShell);
window.visualViewport?.addEventListener('resize', syncShell);
game.events.once(Phaser.Core.Events.READY, syncShell);
syncShell();

declare global {
  interface Window {
    /** Exposed for Playwright and for poking at the game in devtools. */
    __DECODIFY__?: Phaser.Game;
  }
}

window.__DECODIFY__ = game;

export default game;
