import type { PointLike } from 'wglt';
import type { Actor } from '../actor';
import { Animation } from './animation';

const DURATION = 12;

export class BumpAnimation extends Animation {
  readonly actor: Actor;
  readonly dx: number;
  readonly dy: number;

  constructor(actor: Actor, target: PointLike) {
    super(DURATION, true);
    this.actor = actor;
    this.dx = target.x - actor.x;
    this.dy = target.y - actor.y;
  }

  update(): void {
    const t = DURATION - this.countdown;

    if (t >= 0 && t < 4) {
      this.actor.offset.x += this.dx;
      this.actor.offset.y += this.dy;
    }

    if (t >= 4 && t < 8) {
      this.actor.offset.x -= this.dx;
      this.actor.offset.y -= this.dy;
    }

    super.update();
  }
}
