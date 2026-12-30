import { Message, Pico8Palette, Sprite, Vec2 } from 'wglt';
import { type Ability, TargetType } from '../ability';
import type { Fighter } from '../actors/fighter';
import { SlideAnimation } from '../animations/slideanimation';
import { Sprites } from '../constants';
import type { Game } from '../game';

const RANGE = 10;
const DAMAGE = 20;
const TOOLTIP_MESSAGES = [
  new Message('Shadow Strike', Pico8Palette.WHITE),
  new Message('Instant cast', Pico8Palette.WHITE),
  new Message('Appear behind your target up to 25 yards away,', Pico8Palette.YELLOW),
  new Message('dealing double damage.', Pico8Palette.YELLOW),
];

export class ShadowStrikeAbility implements Ability {
  readonly game: Game;
  readonly sprite: Sprite;
  readonly name: string;
  readonly targetType: TargetType;
  readonly minRange: number;
  readonly maxRange: number;
  readonly cooldown: number;
  readonly tooltipMessages: Message[];

  constructor(game: Game) {
    this.game = game;
    this.sprite = Sprites.SHADOW_STRIKE_ICON_16x16;
    this.name = 'SHADOW STRIKE';
    this.targetType = TargetType.ENTITY;
    this.minRange = 1;
    this.maxRange = RANGE;
    this.cooldown = 10;
    this.tooltipMessages = TOOLTIP_MESSAGES;
  }

  cast(caster: Fighter, target: Fighter): boolean {
    const game = this.game;
    const distance = caster.distanceTo(target);
    if (distance > RANGE) {
      if (caster === game.player) {
        game.log('Target out of range.', Pico8Palette.LIGHT_GRAY);
      }
      return false;
    }

    if (game.tileMap && !game.tileMap.isVisible(target.x, target.y)) {
      if (caster === game.player) {
        game.log('Target not visible.', Pico8Palette.LIGHT_GRAY);
      }
      return false;
    }

    // Find the tile that is closest to the opposite side.
    // Note that this is different than "farthest" tile,
    // which can result in moving at an angle.
    const targetX = caster.x + 2 * (target.x - caster.x);
    const targetY = caster.y + 2 * (target.y - caster.y);
    let bestTile: Vec2 | null = null;
    let bestDistance = 1000.0;

    for (let y = target.y - 1; y <= target.y + 1; y++) {
      for (let x = target.x - 1; x <= target.x + 1; x++) {
        if (game.isBlocked(x, y)) {
          // Blocked or occupied
          continue;
        }
        const distance = Math.hypot(x - targetX, y - targetY);
        if (distance < bestDistance) {
          bestTile = new Vec2(x, y);
          bestDistance = distance;
        }
      }
    }

    if (!bestTile) {
      if (caster === game.player) {
        game.log('No free spaces available.', Pico8Palette.LIGHT_GRAY);
      }
      return false;
    }

    const count = 4;
    const xSpeed = ((bestTile.x - caster.x) * game.tileSize.width) / count;
    const ySpeed = ((bestTile.y - caster.y) * game.tileSize.height) / count;
    game.addAnimation(new SlideAnimation(caster, xSpeed, ySpeed, count)).onDone(() => {
      caster.x = (bestTile as Vec2).x;
      caster.y = (bestTile as Vec2).y;
      caster.attack(target, DAMAGE);
      caster.ap--;
    });
    return true;
  }
}
