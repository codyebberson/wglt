import { Sprites } from '../constants';
import type { Game } from '../game';
import { Enemy } from './enemy';

export class Flamer extends Enemy {
  constructor(game: Game, x: number, y: number) {
    super(game, x, y, 'FLAMER', Sprites.FLAMER);
    this.maxHp = this.hp = 10;
  }
}
