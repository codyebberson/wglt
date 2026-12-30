import { Sprites } from '../constants';
import type { Game } from '../game';
import { Enemy } from './enemy';

export class Brute extends Enemy {
  constructor(game: Game, x: number, y: number) {
    super(game, x, y, 'BRUTE', Sprites.BRUTE);
    this.maxHp = this.hp = 100;
  }
}
