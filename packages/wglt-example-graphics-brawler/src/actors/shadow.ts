import { Sprites } from '../constants';
import type { Game } from '../game';
import { Enemy } from './enemy';

export class Shadow extends Enemy {
  constructor(game: Game, x: number, y: number) {
    super(game, x, y, 'SHADOW', Sprites.SHADOW);
    this.maxHp = this.hp = 30;
  }
}
