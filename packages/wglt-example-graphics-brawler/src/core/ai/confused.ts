import type { Actor } from '../actor';
import { AI } from './ai';

/** Stumbles in random directions for a number of turns, then restores the previous AI. */
export class ConfusedAI extends AI {
  readonly previous?: AI;
  turnsLeft: number;

  constructor(actor: Actor, turns: number) {
    super(actor);
    // If already confused, restart the count but keep the original AI
    this.previous = actor.ai instanceof ConfusedAI ? actor.ai.previous : actor.ai;
    this.turnsLeft = turns;
  }

  get status(): string | undefined {
    // At 0 the actor recovers and acts normally on its next turn
    if (this.turnsLeft <= 0) {
      return undefined;
    }
    return `CONFUSED: ${this.turnsLeft} ${this.turnsLeft === 1 ? 'TURN' : 'TURNS'}`;
  }

  doAi(): void {
    if (this.turnsLeft > 0) {
      const rng = this.actor.game.rng;
      this.actor.move(rng.nextRange(-1, 2), rng.nextRange(-1, 2));
      this.turnsLeft--;
      return;
    }

    // Recovered: act normally this turn
    this.actor.ai = this.previous;
    this.previous?.doAi();
  }
}
