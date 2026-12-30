import type { Message, PointLike, Sprite } from 'wglt';
import type { Actor } from './actor';
import type { Player } from './actors/player';

export const TargetType = {
  /** An enemy on the map. */
  ENEMY: 0,
  /** Any tile on the map. */
  TILE: 1,
} as const;

export type TargetType = (typeof TargetType)[keyof typeof TargetType];

export interface Ability {
  readonly name: string;
  readonly sprite: Sprite;
  readonly targetType: TargetType;
  /** Maximum distance to the target, in tiles. Checked before cast is called. */
  readonly range: number;
  /** Turns to wait before using the ability again. */
  readonly cooldown: number;
  readonly tooltipMessages: Message[];

  /**
   * Uses the ability. The target is an Actor for ENEMY abilities, and a tile for TILE abilities.
   * Returns false if the ability could not be used, so the player can choose another target.
   */
  cast(caster: Player, target: Actor | PointLike): boolean;
}
