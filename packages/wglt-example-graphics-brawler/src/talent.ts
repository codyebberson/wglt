import type { Ability } from './ability';
import type { Player } from './actors/player';

/** An ability the player knows, with its cooldown. */
export class Talent {
  readonly player: Player;
  readonly ability: Ability;
  /** Turns left until the talent can be used again. */
  cooldown: number;

  constructor(player: Player, ability: Ability) {
    this.player = player;
    this.ability = ability;
    this.cooldown = 0;
  }

  /** Starts choosing a target, if it is the player's turn and the talent is ready. */
  use(): void {
    const game = this.player.game;
    if (this.cooldown === 0 && game.isPlayerTurn()) {
      game.startTargeting(this);
    }
  }
}
