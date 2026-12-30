import type { Sprite } from 'wglt';
import { Actor } from '../actor';
import { BasicAI } from '../ai/basic';
import { Sprites } from '../constants';
import type { Game } from '../game';

const ENEMY_DAMAGE = 10;
const ENEMY_POINTS = 100;

export interface EnemyType {
  readonly name: string;
  readonly sprite: Sprite;
  readonly hp: number;
}

export const EnemyTypes = {
  PUNK: { name: 'PUNK', sprite: Sprites.PUNK, hp: 10 },
  FLAMER: { name: 'FLAMER', sprite: Sprites.FLAMER, hp: 10 },
  SLASHER: { name: 'SLASHER', sprite: Sprites.SLASHER, hp: 20 },
  SHADOW: { name: 'SHADOW', sprite: Sprites.SHADOW, hp: 30 },
  AGENT: { name: 'AGENT', sprite: Sprites.AGENT, hp: 50 },
  BRUTE: { name: 'BRUTE', sprite: Sprites.BRUTE, hp: 100 },
} satisfies Record<string, EnemyType>;

export class Enemy extends Actor {
  constructor(game: Game, x: number, y: number, type: EnemyType) {
    super(game, x, y, type.name, type.sprite, type.hp, ENEMY_DAMAGE);
    this.ai = new BasicAI(this);
  }

  onDeath(): void {
    this.game.log(`${this.name} is down!`);
    this.game.score += ENEMY_POINTS;
  }
}
