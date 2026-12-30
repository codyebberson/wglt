import { Vec2 } from 'wglt';
import { fillRect } from '../draw';
import type { Game } from '../game';
import { Palette } from '../palette';
import { Animation } from './animation';

/** A small flame that flies in a straight line. Positions are in map pixels. */
export class ProjectileAnimation extends Animation {
  readonly position: Vec2;
  readonly velocity: Vec2;

  constructor(from: Vec2, to: Vec2, pixelsPerFrame = 8) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const frames = Math.max(1, Math.ceil(Math.hypot(dx, dy) / pixelsPerFrame));
    super(frames, true);
    this.position = new Vec2(from.x, from.y);
    this.velocity = new Vec2(dx / frames, dy / frames);
  }

  update(): void {
    super.update();
    this.position.add(this.velocity);
  }

  draw(game: Game): void {
    const x = Math.round(this.position.x - game.viewport.x);
    const y = Math.round(this.position.y - game.viewport.y);
    const flicker = game.rng.nextRange(0, 2);
    fillRect(game.app, x - 3, y - 3, 6, 6, Palette.ORANGE);
    fillRect(game.app, x - 1, y - 2 - flicker, 2, 2, Palette.YELLOW);
  }
}
