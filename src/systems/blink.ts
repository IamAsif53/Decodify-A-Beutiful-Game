/**
 * Glitch Walker blink targeting. Pure logic, no Phaser, no `@/` imports.
 *
 * Returns the furthest x (up to `maxTiles` tiles ahead, trying the longest
 * first) where the walker can safely land, or null if it cannot blink at all.
 * A destination is safe when there is floor under it, its body column is not
 * inside a wall, and no wall stands at body height on the way there.
 */
export function blinkTarget(
  x: number,
  footY: number,
  dir: 1 | -1,
  tile: number,
  isSolidAt: (px: number, py: number) => boolean,
  maxTiles = 2,
): number | null {
  for (let n = Math.floor(maxTiles); n >= 1; n--) {
    const destX = x + dir * tile * n;
    if (!isSolidAt(destX, footY + 4)) continue;
    let clear = true;
    for (let k = 1; k <= n; k++) {
      if (isSolidAt(x + dir * tile * k, footY - 8)) {
        clear = false;
        break;
      }
    }
    if (clear) return destX;
  }
  return null;
}
