import { ArrayList } from 'wglt';
import { Actor } from '../actor';
import { Sprites } from '../constants';
import type { Game } from '../game';
import { playGameOverSong } from '../music';
import { Palette } from '../palette';
import type { Talent } from '../talent';

const PLAYER_HP = 100;
const PLAYER_DAMAGE = 10;

export class Player extends Actor {
  readonly talents: ArrayList<Talent>;

  constructor(game: Game, x: number, y: number) {
    super(game, x, y, 'PLAYER', Sprites.PLAYER, PLAYER_HP, PLAYER_DAMAGE);
    this.talents = new ArrayList<Talent>();
  }

  startTurn(): void {
    super.startTurn();
    for (let i = 0; i < this.talents.length; i++) {
      const talent = this.talents.get(i);
      if (talent.cooldown > 0) {
        talent.cooldown--;
      }
    }
  }

  onDeath(): void {
    this.game.log('YOU DIED!', Palette.RED);
    this.game.gameOverTime = Date.now();
    playGameOverSong();
  }
}
