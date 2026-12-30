import { Sprite } from 'wglt';
import { Actor } from '../actor';
import { BasicEnemy } from '../ai/basic';
import type { Game } from '../game';
import { Fighter } from './fighter';
import { Player } from './player';

export class Enemy extends Fighter {
  points: number = 100;

  constructor(game: Game, x: number, y: number, name: string, sprite: Sprite) {
    super(game, x, y, name, sprite);
    this.hp = 20;
    this.ai = new BasicEnemy(this, calculateDamage);
  }

  onBump(player: Actor): boolean {
    player.attack(this, 10);
    return true;
  }

  onDeath(): void {
    this.game.log(`${this.name} is dead`);
    this.blocks = false;
    this.ai = undefined;
    this.name = `remains of ${this.name}`;
    this.sendToBack();

    const xpGain = 10;
    const player = this.game.player as Player;
    player.xp += xpGain;
    this.game.score += this.points;

    while (player.xp >= player.maxXp) {
      player.level++;
      player.xp = 0;
      player.maxXp *= 2;
      this.game.log(`You reached level ${player.level}`, 0xff8000ff);
    }
  }
}

function calculateDamage(_attacker: Actor, _target: unknown): number {
  return 10;
}
