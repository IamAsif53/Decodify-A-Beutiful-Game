/**
 * Loads the pixel fonts from `public/fonts` via the browser FontFace API.
 * Never rejects: on timeout, error, or a missing API we just fall back to the
 * CSS fallback fonts in GAME.PIXEL / GAME.TERM.
 */
export function loadPixelFonts(timeoutMs = 2000): Promise<void> {
  return new Promise<void>((resolve) => {
    let done = false;
    const finish = (): void => {
      if (done) return;
      done = true;
      resolve();
    };
    try {
      if (typeof FontFace === 'undefined' || typeof document === 'undefined') {
        finish();
        return;
      }
      setTimeout(finish, timeoutMs);
      const faces = [
        new FontFace('Press Start 2P', 'url(fonts/PressStart2P-Regular.ttf)'),
        new FontFace('VT323', 'url(fonts/VT323-Regular.ttf)'),
      ];
      Promise.all(
        faces.map((face) =>
          face.load().then((loaded) => {
            document.fonts.add(loaded);
          }),
        ),
      ).then(finish, finish);
    } catch {
      finish();
    }
  });
}
