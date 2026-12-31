import { type Color, Message, type PointLike, type Sprite, Vec2 } from 'wglt';
import type { Actor } from './actor';
import { BumpAnimation } from './animations/bump';
import { BurstAnimation } from './animations/burst';
import { ProjectileAnimation } from './animations/projectile';
import { SlideAnimation } from './animations/slide';
import { TILE_SIZE } from './constants';
import type { Effect } from './effects';
import { Palette } from './palette';
import { playHitSound } from './sounds';

/**
 * What the player chooses when using the ability.
 * - self: nothing to choose; the ability is centered on the caster
 * - enemy: a hostile actor
 * - tile: any tile
 * - freeTile: an empty tile, such as a place to land
 */
export type Targeting = 'self' | 'enemy' | 'tile' | 'freeTile';

/** Which hostile actors the effects apply to, around the chosen target. */
export type Area =
  | { readonly shape: 'target' }
  | { readonly shape: 'radius'; readonly radius: number }
  | { readonly shape: 'adjacent' };

/**
 * How the ability gets to its target, before the effects apply.
 * - instant: no movement
 * - melee: a bump toward the target
 * - projectile: a flame flies to the target
 * - dashBehind: slide to the free tile on the far side of the target, then strike
 * - charge: slide to the free tile on the near side of the target, then strike
 * - leap: jump to the target tile
 */
export type Delivery = 'instant' | 'melee' | 'projectile' | 'dashBehind' | 'charge' | 'leap';

/**
 * An ability, described as data: what it targets, how it gets there, and what it does.
 * Tooltips are built from the same data, so they always match what the ability does.
 */
export interface Ability {
  /** Unique id, used by rewards and upgrades. */
  readonly id: string;
  readonly name: string;
  /** Icon for the shortcut bar, 16x16. */
  readonly icon: Sprite;
  /** One line of flavor text. Keep it to 24 characters, to fit beside the shortcut bar. */
  readonly description: string;
  readonly targeting: Targeting;
  /** Maximum distance to the target, in tiles. Ignored for self abilities. */
  readonly range: number;
  readonly area: Area;
  readonly delivery: Delivery;
  readonly effects: readonly Effect[];
  /** Turns to wait before using the ability again. */
  readonly cooldown: number;
  /** Particle colors for area abilities. Default is white and yellow sparks. */
  readonly burstColors?: readonly Color[];
}

/** Builds tooltip lines from an ability's data. */
export function describeAbility(ability: Ability): Message[] {
  const lines = [
    new Message(ability.name, Palette.WHITE),
    new Message(ability.description, Palette.YELLOW),
  ];
  for (const effect of ability.effects) {
    lines.push(new Message(effect.text, Palette.YELLOW));
  }
  const area = describeArea(ability);
  if (area) {
    lines.push(new Message(area, Palette.GREEN));
  }
  if (ability.targeting !== 'self') {
    const range = ability.range < 2 ? 'MELEE' : `${ability.range} TILES`;
    lines.push(new Message(`RANGE: ${range}`, Palette.GREEN));
  }
  lines.push(new Message(`COOLDOWN: ${ability.cooldown} TURNS`, Palette.GREEN));
  return lines;
}

/** Short range and cooldown text, such as "RANGE 8  COOLDOWN 12". */
export function describeRangeAndCooldown(ability: Ability): string {
  let range = `RANGE ${ability.range}`;
  if (ability.targeting === 'self') {
    range = 'SELF';
  } else if (ability.range < 2) {
    range = 'MELEE';
  }
  return `${range}  COOLDOWN ${ability.cooldown}`;
}

/** Describes which foes an area ability hits, or returns undefined for a single target. */
export function describeArea(ability: Ability): string | undefined {
  if (ability.area.shape === 'radius') {
    return `HITS FOES WITHIN ${ability.area.radius} TILES`;
  }
  if (ability.area.shape === 'adjacent') {
    return 'HITS ALL ADJACENT FOES';
  }
  return undefined;
}

/**
 * Uses an ability on a target that has already been checked for range.
 * The caster's turn ends when the effects apply, which can be after an animation.
 * Returns false if the ability could not be used, such as no room to dash.
 */
export function castAbility(ability: Ability, caster: Actor, target: PointLike): boolean {
  const game = caster.game;
  const center = new Vec2(target.x, target.y);
  const resolve = (): void => applyEffects(ability, caster, center);

  switch (ability.delivery) {
    case 'instant':
      resolve();
      break;

    case 'melee':
      caster.face(target.x);
      game.addAnimation(new BumpAnimation(caster, target));
      game.blocked = true;
      resolve();
      break;

    case 'projectile': {
      const half = TILE_SIZE / 2;
      const from = new Vec2(caster.pixelX + half, caster.pixelY + half);
      const to = new Vec2(target.x * TILE_SIZE + half, target.y * TILE_SIZE + half);
      game.addAnimation(new ProjectileAnimation(from, to)).onDone(resolve);
      break;
    }

    case 'dashBehind':
    case 'charge': {
      // Aim for the point opposite the caster, or for the caster itself
      const toward =
        ability.delivery === 'dashBehind'
          ? new Vec2(2 * target.x - caster.x, 2 * target.y - caster.y)
          : caster;
      const destination = findFreeNeighbor(caster, target, toward);
      if (!destination) {
        game.log('No room to get there.', Palette.LIGHT_GRAY);
        return false;
      }
      slideTo(caster, destination, 4, () => {
        caster.face(target.x);
        game.addAnimation(new BumpAnimation(caster, target));
        resolve();
      });
      break;
    }

    case 'leap':
      slideTo(caster, target, 8, resolve);
      break;
  }

  game.log(`${caster.name} uses ${ability.name}!`, Palette.LIGHT_GRAY);
  return true;
}

function applyEffects(ability: Ability, caster: Actor, center: PointLike): void {
  const game = caster.game;
  const area = ability.area;

  if (area.shape !== 'target') {
    const radius = area.shape === 'radius' ? area.radius + 0.5 : 1.5;
    const half = TILE_SIZE / 2;
    const pixelCenter = new Vec2(center.x * TILE_SIZE + half, center.y * TILE_SIZE + half);
    game.addAnimation(new BurstAnimation(pixelCenter, radius * TILE_SIZE, ability.burstColors));
  }

  const victims = [...game.actors].filter(
    (actor) => caster.isHostileTo(actor) && isInArea(area, actor.x - center.x, actor.y - center.y)
  );

  if (victims.length > 0) {
    playHitSound();
  }
  for (const victim of victims) {
    for (const effect of ability.effects) {
      if (victim.hp > 0) {
        effect.apply(caster, victim);
      }
    }
  }
  caster.ap = 0;
}

/** Returns whether a tile, offset from the area's center, is inside the area. */
export function isInArea(area: Area, dx: number, dy: number): boolean {
  if (area.shape === 'radius') {
    return Math.hypot(dx, dy) <= area.radius;
  }
  if (area.shape === 'adjacent') {
    return Math.max(Math.abs(dx), Math.abs(dy)) === 1;
  }
  return dx === 0 && dy === 0;
}

/** Slides an actor to a tile, then moves it there and calls done. */
function slideTo(actor: Actor, to: PointLike, frames: number, done: () => void): void {
  const game = actor.game;
  const xSpeed = ((to.x - actor.x) * game.tileSize.width) / frames;
  const ySpeed = ((to.y - actor.y) * game.tileSize.height) / frames;
  actor.face(to.x);
  game.addAnimation(new SlideAnimation(actor, xSpeed, ySpeed, frames)).onDone(() => {
    actor.x = to.x;
    actor.y = to.y;
    done();
  });
}

/** Returns the free tile next to the target that is closest to a point. */
function findFreeNeighbor(
  caster: Actor,
  target: PointLike,
  toward: PointLike
): PointLike | undefined {
  const game = caster.game;
  let best: Vec2 | undefined;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (let y = target.y - 1; y <= target.y + 1; y++) {
    for (let x = target.x - 1; x <= target.x + 1; x++) {
      // The caster's own tile counts as free: it is about to leave it
      const isCasterTile = x === caster.x && y === caster.y;
      if (!isCasterTile && game.isBlocked(x, y)) {
        continue;
      }
      const distance = Math.hypot(x - toward.x, y - toward.y);
      if (distance < bestDistance) {
        best = new Vec2(x, y);
        bestDistance = distance;
      }
    }
  }
  return best;
}
