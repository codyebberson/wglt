import type { Actor } from '../actor';

/** Decides what an actor does on its turn. */
export abstract class AI {
  readonly actor: Actor;

  constructor(actor: Actor) {
    this.actor = actor;
  }

  abstract doAi(): void;

  /** A short status for the HUD, such as "CONFUSED: 2 TURNS", or undefined for none. */
  get status(): string | undefined {
    return undefined;
  }
}
