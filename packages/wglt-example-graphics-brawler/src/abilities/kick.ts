import { Message } from 'wglt';
import { type Ability, TargetType } from '../ability';
import type { Actor } from '../actor';
import type { Player } from '../actors/player';
import { ConfusedAI } from '../ai/confused';
import { Sprites } from '../constants';
import { Palette } from '../palette';

const DAMAGE = 10;
const CONFUSED_TURNS = 3;
const COOLDOWN = 5;

/** Kicks an adjacent enemy, leaving it stumbling around for a few turns. */
export const Kick: Ability = {
  name: 'KICK',
  sprite: Sprites.KICK_ICON,
  targetType: TargetType.ENEMY,
  range: 1.5,
  cooldown: COOLDOWN,
  tooltipMessages: [
    new Message('KICK', Palette.WHITE),
    new Message(`USE LEG FOR ${DAMAGE} DAMAGE`, Palette.YELLOW),
    new Message('MAKE FOE PUNCH-DRUNK!', Palette.YELLOW),
    new Message('RANGE: MELEE', Palette.GREEN),
    new Message(`DURATION: ${CONFUSED_TURNS} TURNS`, Palette.GREEN),
    new Message(`COOLDOWN: ${COOLDOWN} TURNS`, Palette.GREEN),
  ],

  cast(caster: Player, target: Actor): boolean {
    caster.attack(target, DAMAGE);
    if (target.hp > 0) {
      target.ai = new ConfusedAI(target, CONFUSED_TURNS);
      caster.game.log(`${target.name} is punch-drunk!`, Palette.GREEN);
    }
    return true;
  },
};
