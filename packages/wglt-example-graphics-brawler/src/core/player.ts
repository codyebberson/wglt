import { ArrayList, type Sprite } from 'wglt';
import type { Ability } from './ability';
import { Actor } from './actor';
import type { Game } from './game';
import { playGameOverSong } from './music';
import { Palette } from './palette';
import { Talent } from './talent';

export class Player extends Actor {
  /** The player's abilities. Listen to this list to update the GUI when one is learned. */
  readonly talents: ArrayList<Talent>;

  constructor(game: Game, x: number, y: number, sprite: Sprite, hp: number, damage: number) {
    super(game, x, y, 'PLAYER', sprite, 'player', hp, damage);
    this.talents = new ArrayList<Talent>();
  }

  hasAbility(id: string): boolean {
    return [...this.talents].some((talent) => talent.ability.id === id);
  }

  learn(ability: Ability): void {
    this.talents.add(new Talent(this, ability));
  }

  /** Replaces an ability with a stronger version, keeping its place on the shortcut bar. */
  upgrade(from: Ability, to: Ability): void {
    for (const talent of this.talents) {
      if (talent.ability.id === from.id) {
        talent.ability = to;
      }
    }
  }

  startTurn(): void {
    super.startTurn();
    for (const talent of this.talents) {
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
