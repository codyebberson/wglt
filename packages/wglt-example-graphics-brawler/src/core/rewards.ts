import type { RNG, Sprite } from 'wglt';
import { type Ability, describeArea, describeRangeAndCooldown } from './ability';
import type { Game } from './game';

/** Something the player can pick after clearing a level. */
export interface Reward {
  /** Unique id. A reward that is not repeatable is offered only until it is taken. */
  readonly id: string;
  readonly name: string;
  /** Icon for the reward card, 32x32. */
  readonly icon: Sprite;
  /** Text for the reward card. Each string is wrapped to fit the card. */
  readonly description: readonly string[];
  /** Extra lines below the description, in green, such as range and cooldown. */
  readonly details?: readonly string[];
  /** Relative chance of being offered. Default is 1. */
  readonly weight?: number;
  /** Whether it can be taken more than once. Default is false. */
  readonly repeatable?: boolean;
  /** Whether it can be offered now, such as an upgrade for an ability the player has. */
  isAvailable?(game: Game): boolean;
  apply(game: Game): void;
}

/**
 * Picks up to count different rewards from the pool, at random by weight.
 * Skips rewards already taken (unless repeatable) and rewards that are not available.
 */
export function chooseRewards(
  pool: readonly Reward[],
  game: Game,
  taken: ReadonlySet<string>,
  count: number,
  rng: RNG
): Reward[] {
  const candidates = pool.filter(
    (reward) => (reward.repeatable || !taken.has(reward.id)) && (reward.isAvailable?.(game) ?? true)
  );
  const result: Reward[] = [];
  while (result.length < count && candidates.length > 0) {
    const total = candidates.reduce((sum, reward) => sum + (reward.weight ?? 1), 0);
    let roll = rng.nextFloat() * total;
    let index = 0;
    while (index < candidates.length - 1 && roll >= (candidates[index].weight ?? 1)) {
      roll -= candidates[index].weight ?? 1;
      index++;
    }
    result.push(candidates[index]);
    candidates.splice(index, 1);
  }
  return result;
}

/** A reward that teaches a new ability. */
export function abilityReward(ability: Ability, icon: Sprite, weight?: number): Reward {
  return {
    id: `ability:${ability.id}`,
    name: ability.name,
    icon,
    description: [ability.description, ...effectTexts(ability)],
    details: abilityDetails(ability),
    weight,
    isAvailable: (game): boolean => !game.player.hasAbility(ability.id),
    apply: (game): void => game.player.learn(ability),
  };
}

/** A reward that replaces an ability the player has with a stronger version. */
export function upgradeReward(from: Ability, to: Ability, icon: Sprite, weight?: number): Reward {
  return {
    id: `upgrade:${to.id}`,
    name: to.name,
    icon,
    description: [`UPGRADES ${from.name}`, ...effectTexts(to)],
    details: abilityDetails(to),
    weight,
    isAvailable: (game): boolean => game.player.hasAbility(from.id),
    apply: (game): void => game.player.upgrade(from, to),
  };
}

function effectTexts(ability: Ability): string[] {
  return ability.effects.map((effect) => effect.text);
}

/** The green lines on an ability's reward card: its area, range, and cooldown. */
function abilityDetails(ability: Ability): string[] {
  const area = describeArea(ability);
  return [...(area ? [area] : []), describeRangeAndCooldown(ability)];
}
