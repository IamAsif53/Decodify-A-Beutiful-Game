/**
 * Capacitor shell hooks: immersive status bar and back-button pause.
 * Safe no-ops when running in a normal browser / Vercel deploy.
 */

import { gameState } from '@/systems/GameState';

export async function initNativeShell(): Promise<void> {
  const cap = (window as Window & { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  if (!cap?.isNativePlatform?.()) return;

  try {
    const { StatusBar, Style } = await import('@capacitor/status-bar');
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.hide();
    await StatusBar.setOverlaysWebView({ overlay: true });
  } catch {
    // Plugin may be unavailable in some WebView builds.
  }

  try {
    const { App } = await import('@capacitor/app');
    App.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) {
        window.history.back();
        return;
      }
      const game = window.__DECODIFY__;
      if (!game) return;
      if (game.scene.isActive('Pause')) {
        game.scene.stop('Pause');
        game.scene.resume('Game');
        return;
      }
      if (game.scene.isActive('Game') && !game.scene.isPaused('Game')) {
        const gameScene = game.scene.getScene('Game');
        gameScene.scene.pause();
        gameScene.scene.launch('Pause', { levelId: gameState.currentLevelId || '1-1' });
      }
    });
  } catch {
    // ignore
  }
}
