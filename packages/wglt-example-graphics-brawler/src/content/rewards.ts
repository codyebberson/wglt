import type { Game } from '../core/game';
import { abilityReward, type Reward, upgradeReward } from '../core/rewards';
import { Charge, HeroicLeap, Kick, KickII, Molotov, Roundhouse, ShadowStrike } from './abilities';
import { largeIcon } from './sprites';

const STOUT_BEER: Reward = {
  id: 'stout-beer',
  name: 'STOUT BEER',
  icon: largeIcon('RAGE'),
  description: ['+20 MAX HP', 'HEAL TO FULL'],
  repeatable: true,
  apply: (game: Game): void => {
    game.player.maxHp += 20;
    game.player.hp = game.player.maxHp;
  },
};

const HARD_LIQUOR: Reward = {
  id: 'hard-liquor',
  name: 'HARD LIQUOR',
  icon: largeIcon('FURY'),
  description: ['+5 PUNCH DAMAGE'],
  repeatable: true,
  apply: (game: Game): void => {
    game.player.damage += 5;
  },
};

const LEATHER_JACKET: Reward = {
  id: 'leather-jacket',
  name: 'LEATHER JACKET',
  icon: largeIcon('REFLECT'),
  description: ['TAKE 2 LESS DAMAGE FROM EVERY HIT'],
  repeatable: true,
  weight: 0.5,
  apply: (game: Game): void => {
    game.player.armor += 2;
  },
};

export const BrawlerRewards: readonly Reward[] = [
  STOUT_BEER,
  HARD_LIQUOR,
  LEATHER_JACKET,
  abilityReward(Molotov, largeIcon('THROW'), 2),
  abilityReward(ShadowStrike, largeIcon('SHADOW_STRIKE'), 2),
  abilityReward(Roundhouse, largeIcon('ROUNDHOUSE'), 2),
  abilityReward(HeroicLeap, largeIcon('HERO'), 2),
  abilityReward(Charge, largeIcon('CHARGE'), 2),
  upgradeReward(Kick, KickII, largeIcon('KICK')),
];
