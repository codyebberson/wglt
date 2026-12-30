import { Sprites } from '../constants';
import type { Game } from '../game';
import { Enemy } from './enemy';

export class Slasher extends Enemy {
  constructor(game: Game, x: number, y: number) {
    super(game, x, y, 'SLASHER', Sprites.SLASHER);
    this.maxHp = this.hp = 20;
  }
}
