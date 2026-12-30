import { Message, type PointLike, Vec2 } from 'wglt';
import { type Ability, TargetType } from '../ability';
import type { Player } from '../actors/player';
import { ExplosionAnimation } from '../animations/explosion';
import { ProjectileAnimation } from '../animations/projectile';
import { Sprites, TILE_SIZE } from '../constants';
import { Palette } from '../palette';

const RANGE = 10;
const RADIUS = 3;
const DAMAGE = 12;
const COOLDOWN = 20;

/** Throws a flaming bottle at a tile, burning every enemy near where it lands. */
export const Molotov: Ability = {
  name: 'MOLOTOV',
  sprite: Sprites.THROW_ICON,
  targetType: TargetType.TILE,
  range: RANGE,
  cooldown: COOLDOWN,
  tooltipMessages: [
    new Message('MOLOTOV', Palette.WHITE),
    new Message('THROW A FLAMING BOTTLE', Palette.YELLOW),
    new Message(`BURNS FOES WITHIN ${RADIUS} TILES`, Palette.YELLOW),
    new Message(`FOR ${DAMAGE} DAMAGE`, Palette.YELLOW),
    new Message(`RANGE: ${RANGE} TILES`, Palette.GREEN),
    new Message(`COOLDOWN: ${COOLDOWN} TURNS`, Palette.GREEN),
  ],

  cast(caster: Player, target: PointLike): boolean {
    const game = caster.game;
    const half = TILE_SIZE / 2;
    const from = new Vec2(caster.pixelX + half, caster.pixelY + half);
    const to = new Vec2(target.x * TILE_SIZE + half, target.y * TILE_SIZE + half);

    // The turn ends when the bottle lands
    game.addAnimation(new ProjectileAnimation(from, to)).onDone(() => {
      game.addAnimation(new ExplosionAnimation(to, (RADIUS + 0.5) * TILE_SIZE));
      game.log('The molotov explodes!', Palette.ORANGE);
      for (const enemy of game.getEnemies()) {
        if (enemy.distanceTo(target) <= RADIUS) {
          enemy.takeDamage(DAMAGE);
        }
      }
      caster.ap--;
    });
    return true;
  },
};
