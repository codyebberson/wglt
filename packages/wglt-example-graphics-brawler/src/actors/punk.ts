import { Sprites } from '../constants';
import type { Game } from '../game';
import { Enemy } from './enemy';

export class Punk extends Enemy {
  constructor(game: Game, x: number, y: number) {
    super(game, x, y, 'PUNK', Sprites.PUNK);
    this.maxHp = this.hp = 10;
  }
}
