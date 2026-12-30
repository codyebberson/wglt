import { Sprites } from '../constants';
import type { Game } from '../game';
import { Enemy } from './enemy';

export class Agent extends Enemy {
  constructor(game: Game, x: number, y: number) {
    super(game, x, y, 'AGENT', Sprites.AGENT);
    this.maxHp = this.hp = 50;
  }
}
