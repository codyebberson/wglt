import { Message, Sprite } from 'wglt';
import { type Ability, TargetType } from '../ability';
import { Actor } from '../actor';
import { ConfusedEnemy } from '../ai/confused';
import { Sprites } from '../constants';
import type { Game } from '../game';
import { Palette } from '../palette';

export class KickAbility implements Ability {
  readonly game: Game;
  name: string;
  sprite: Sprite;
  targetType: TargetType;
  cooldown: number;
  tooltipMessages: Message[];
  minRange = 1;
  maxRange = 1.5;

  constructor(game: Game) {
    this.game = game;
    this.name = 'KICK';
    this.sprite = Sprites.KICK_ICON_16x16;
    this.targetType = TargetType.ENTITY;
    this.cooldown = 5;
    this.tooltipMessages = [
      new Message('KICK', Palette.WHITE),
      new Message('USE LEG FOR 10 DAMAGE', Palette.YELLOW),
      new Message('MAKE FOE PUNCH-DRUNK!', Palette.YELLOW),
      new Message('RANGE: MELEE', Palette.GREEN),
      new Message('DURATION: 3 TURNS', Palette.GREEN),
      new Message('COOLDOWN: 5 TURNS', Palette.GREEN),
    ];
  }

  cast(caster: Actor, target: Actor): boolean {
    if (caster.distanceTo(target) > this.maxRange) {
      this.game.log('Target out of range.', Palette.LIGHT_GRAY);
      return false;
    }

    target.ai = new ConfusedEnemy(target);
    this.game.log(
      `The eyes of the ${target.name} look vacant, as he stumbles around!`,
      Palette.GREEN
    );
    caster.ap--;
    return true;
  }
}
