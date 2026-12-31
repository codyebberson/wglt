import type { Sprite } from 'wglt';
import { Actor } from './actor';
import { ChaseAI } from './ai/chase';
import type { Game } from './game';

/** A kind of enemy. Scenarios list these in a table. */
export interface EnemyType {
  readonly name: string;
  readonly sprite: Sprite;
  readonly hp: number;
  readonly damage: number;
  /** Score for defeating one. */
  readonly points: number;
}

export class Enemy extends Actor {
  readonly type: EnemyType;

  constructor(game: Game, x: number, y: number, type: EnemyType) {
    super(game, x, y, type.name, type.sprite, 'enemy', type.hp, type.damage);
    this.type = type;
    this.ai = new ChaseAI(this);
  }

  onDeath(): void {
    this.game.log(`${this.name} is down!`);
    this.game.score += this.type.points;
  }
}
