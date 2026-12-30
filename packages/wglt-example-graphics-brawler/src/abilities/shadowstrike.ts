import { Message, type PointLike, Vec2 } from 'wglt';
import { type Ability, TargetType } from '../ability';
import type { Actor } from '../actor';
import type { Player } from '../actors/player';
import { SlideAnimation } from '../animations/slide';
import { Sprites } from '../constants';
import { Palette } from '../palette';

const RANGE = 10;
const DAMAGE = 20;
const COOLDOWN = 10;
const SLIDE_FRAMES = 4;

/** Dashes to the far side of an enemy and strikes it for double damage. */
export const ShadowStrike: Ability = {
  name: 'SHADOW STRIKE',
  sprite: Sprites.SHADOW_STRIKE_ICON,
  targetType: TargetType.ENEMY,
  range: RANGE,
  cooldown: COOLDOWN,
  tooltipMessages: [
    new Message('SHADOW STRIKE', Palette.WHITE),
    new Message('APPEAR BEHIND YOUR TARGET', Palette.YELLOW),
    new Message(`FOR DOUBLE DAMAGE (${DAMAGE})`, Palette.YELLOW),
    new Message(`RANGE: ${RANGE} TILES`, Palette.GREEN),
    new Message(`COOLDOWN: ${COOLDOWN} TURNS`, Palette.GREEN),
  ],

  cast(caster: Player, target: Actor): boolean {
    const game = caster.game;
    const destination = findTileBehind(caster, target);
    if (!destination) {
      game.log('No room behind the target.', Palette.LIGHT_GRAY);
      return false;
    }

    // Slide to the destination, then strike
    const xSpeed = ((destination.x - caster.x) * game.tileSize.width) / SLIDE_FRAMES;
    const ySpeed = ((destination.y - caster.y) * game.tileSize.height) / SLIDE_FRAMES;
    game.addAnimation(new SlideAnimation(caster, xSpeed, ySpeed, SLIDE_FRAMES)).onDone(() => {
      caster.x = destination.x;
      caster.y = destination.y;
      caster.attack(target, DAMAGE);
    });
    return true;
  },
};

/**
 * Returns the free tile next to the target that is closest to the point opposite the caster.
 * This is different from the farthest free tile, which can be off at an angle.
 */
function findTileBehind(caster: Actor, target: Actor): PointLike | undefined {
  const game = caster.game;
  const oppositeX = caster.x + 2 * (target.x - caster.x);
  const oppositeY = caster.y + 2 * (target.y - caster.y);
  let best: Vec2 | undefined;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (let y = target.y - 1; y <= target.y + 1; y++) {
    for (let x = target.x - 1; x <= target.x + 1; x++) {
      if (game.isBlocked(x, y)) {
        continue;
      }
      const distance = Math.hypot(x - oppositeX, y - oppositeY);
      if (distance < bestDistance) {
        best = new Vec2(x, y);
        bestDistance = distance;
      }
    }
  }
  return best;
}
