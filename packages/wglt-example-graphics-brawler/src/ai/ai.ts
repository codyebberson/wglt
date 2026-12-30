import type { Actor } from '../actor';

/** Decides what an actor does on its turn. */
export abstract class AI {
  readonly actor: Actor;

  constructor(actor: Actor) {
    this.actor = actor;
  }

  abstract doAi(): void;
}
