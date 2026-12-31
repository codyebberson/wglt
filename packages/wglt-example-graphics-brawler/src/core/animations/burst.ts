import type { Color, Vec2 } from 'wglt';
import { fillRect } from '../draw';
import type { Game } from '../game';
import { Palette } from '../palette';
import { Animation } from './animation';

const DURATION = 32;
const MAX_PARTICLES = 90;
const DEFAULT_COLORS = [Palette.WHITE, Palette.YELLOW];

/** Flickering particles that fill a circle and die down. The center is in map pixels. */
export class BurstAnimation extends Animation {
  readonly center: Vec2;
  readonly radius: number;
  readonly colors: readonly Color[];

  constructor(center: Vec2, radius: number, colors: readonly Color[] = DEFAULT_COLORS) {
    super(DURATION, false);
    this.center = center;
    this.radius = radius;
    this.colors = colors;
  }

  draw(game: Game): void {
    const rng = game.rng;
    const strength = this.countdown / DURATION;
    const particles = Math.ceil(MAX_PARTICLES * strength);
    for (let i = 0; i < particles; i++) {
      // Random point in the circle; the square root spreads points evenly by area
      const angle = rng.nextFloat() * Math.PI * 2;
      const distance = Math.sqrt(rng.nextFloat()) * this.radius;
      const size = 2 + Math.round(rng.nextFloat() * 8 * strength);
      const x = Math.round(this.center.x + Math.cos(angle) * distance - game.viewport.x);
      const y = Math.round(this.center.y + Math.sin(angle) * distance - game.viewport.y);
      const color = this.colors[rng.nextRange(0, this.colors.length)];
      fillRect(game.app, x - size / 2, y - size / 2, size, size, color);
    }
  }
}
