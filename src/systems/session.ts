import { bus } from '@/core/EventBus';

/**
 * Per-attempt state that must survive a scene restart but not a new run:
 * the letters collected and the deaths in the current level.
 *
 * No Phaser here, so it is unit-testable in Node.
 */
class Session {
  levelId = '';
  glyphs: string[] = [];
  deaths = 0;

  /** Call at the start of every attempt. Deaths only reset on a new level. */
  enterLevel(id: string): void {
    if (id !== this.levelId) {
      this.levelId = id;
      this.deaths = 0;
    }
    this.glyphs = [];
  }

  reset(): void {
    this.levelId = '';
    this.glyphs = [];
    this.deaths = 0;
  }

  addGlyph(letter: string): void {
    this.glyphs.push(letter);
    bus.emit('glyphs:changed', { glyphs: [...this.glyphs] });
  }

  recordDeath(): number {
    this.deaths += 1;
    return this.deaths;
  }
}

export const session = new Session();
