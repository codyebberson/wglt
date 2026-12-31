import { AI } from './ai';

/** Walks toward the player, and attacks when adjacent. */
export class ChaseAI extends AI {
  doAi(): void {
    const actor = this.actor;
    const player = actor.game.player;
    if (player.hp <= 0) {
      return;
    }

    if (actor.distanceTo(player) > 1.5) {
      actor.moveToward(player.x, player.y);
    } else {
      actor.attack(player);
    }
    actor.face(player.x);
  }
}
