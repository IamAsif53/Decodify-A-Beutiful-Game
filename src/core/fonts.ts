/**
 * Loads the UI fonts from `public/fonts` via the browser FontFace API:
 * Orbitron for headings (GAME.PIXEL) and Share Tech Mono for body text (GAME.TERM).
 * `sizeAdjust` keeps the old pixel-font layout sizes working without edits.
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
        new FontFace('Orbitron', 'url(fonts/Orbitron-VF.ttf)', {
          // One fixed weight: the browser renders every Orbitron text at wght 700, so
          // small labels stay legible without a fontStyle on each text object.
          weight: '700',
          sizeAdjust: '118%',
        } as FontFaceDescriptors),
        new FontFace('Share Tech Mono', 'url(fonts/ShareTechMono-Regular.ttf)', {
          sizeAdjust: '80%',
        } as FontFaceDescriptors),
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
