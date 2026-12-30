import type { Actor } from '../actor';
import { Animation } from './animation';

export class SlideAnimation extends Animation {
  readonly actor: Actor;
  readonly dx: number;
  readonly dy: number;

  constructor(actor: Actor, dx: number, dy: number, count: number) {
    super(count, true);
    this.actor = actor;
    this.dx = dx;
    this.dy = dy;
  }

  update(): void {
    this.countdown--;
    if (this.countdown >= 0) {
      this.actor.offset.x += this.dx;
      this.actor.offset.y += this.dy;
    }
    if (this.countdown === 0) {
      this.actor.offset.x = 0;
      this.actor.offset.y = 0;
    }
  }
}
