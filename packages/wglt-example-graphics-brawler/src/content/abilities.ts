import type { Ability } from '../core/ability';
import { confuse, damage } from '../core/effects';
import { Palette } from '../core/palette';
import { smallIcon } from './sprites';

export const Kick: Ability = {
  id: 'kick',
  name: 'KICK',
  icon: smallIcon('KICK'),
  description: 'MAKE FOE PUNCH-DRUNK!',
  targeting: 'enemy',
  range: 1.5,
  area: { shape: 'target' },
  delivery: 'melee',
  effects: [damage(10), confuse(3)],
  cooldown: 5,
};

export const KickII: Ability = {
  ...Kick,
  id: 'kick-2',
  name: 'KICK II',
  effects: [damage(20), confuse(4)],
  cooldown: 4,
};

export const Molotov: Ability = {
  id: 'molotov',
  name: 'MOLOTOV',
  icon: smallIcon('THROW'),
  description: 'THROW A FLAMING BOTTLE',
  targeting: 'tile',
  range: 8,
  area: { shape: 'radius', radius: 2 },
  delivery: 'projectile',
  effects: [damage(12)],
  cooldown: 12,
  burstColors: [Palette.RED, Palette.ORANGE, Palette.YELLOW],
};

export const ShadowStrike: Ability = {
  id: 'shadow-strike',
  name: 'SHADOW STRIKE',
  icon: smallIcon('SHADOW_STRIKE'),
  description: 'APPEAR BEHIND A FOE',
  targeting: 'enemy',
  range: 8,
  area: { shape: 'target' },
  delivery: 'dashBehind',
  effects: [damage(20)],
  cooldown: 8,
};

export const Roundhouse: Ability = {
  id: 'roundhouse',
  name: 'ROUNDHOUSE',
  icon: smallIcon('ROUNDHOUSE'),
  description: 'SPIN AND KICK EVERYONE',
  targeting: 'self',
  range: 0,
  area: { shape: 'adjacent' },
  delivery: 'instant',
  effects: [damage(15)],
  cooldown: 6,
};

export const HeroicLeap: Ability = {
  id: 'heroic-leap',
  name: 'HEROIC LEAP',
  icon: smallIcon('HERO'),
  description: 'LEAP IN AND LAND HARD',
  targeting: 'freeTile',
  range: 5,
  area: { shape: 'adjacent' },
  delivery: 'leap',
  effects: [damage(10), confuse(2)],
  cooldown: 8,
  burstColors: [Palette.LIGHT_GRAY, Palette.WHITE],
};

export const Charge: Ability = {
  id: 'charge',
  name: 'CHARGE',
  icon: smallIcon('CHARGE'),
  description: 'RUSH A FOE AND KNOCK IT SILLY',
  targeting: 'enemy',
  range: 6,
  area: { shape: 'target' },
  delivery: 'charge',
  effects: [damage(15), confuse(2)],
  cooldown: 6,
};
