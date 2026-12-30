import { Sprites } from '../constants';
import type { Game } from '../game';
import { playGameOverSong } from '../music';
import { Fighter } from './fighter';

export class Player extends Fighter {
  level: number;
  xp: number;
  maxXp: number;

  constructor(game: Game, x: number, y: number) {
    super(game, x, y, 'PLAYER', Sprites.PLAYER);
    this.level = 1;
    this.xp = 0;
    this.maxXp = 10;
    this.zIndex = 2;
  }

  onDeath(): void {
    this.game.log('YOU DIED!');
    this.game.gameOverTime = Date.now();
    playGameOverSong();
  }
}
