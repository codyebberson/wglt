import { Sprite } from 'wglt';

/**
 * Ability icons, in sprite sheet order. Each one comes in two sizes:
 * 16x16 in the row at y=672 for the shortcut bar, and 32x32 in the row at y=608 for reward cards.
 */
const ICON_INDEX = {
  PUNCH: 0,
  KICK: 1,
  JUMP: 2,
  CHARGE: 3,
  RAGE: 4,
  GRIT: 5,
  THROW: 6,
  TOUCH: 7,
  FURY: 8,
  REFLECT: 9,
  HERO: 10,
  ROUNDHOUSE: 11,
  SHADOW_STRIKE: 12,
};

export type IconName = keyof typeof ICON_INDEX;

export function smallIcon(name: IconName): Sprite {
  return new Sprite(ICON_INDEX[name] * 32, 672, 16, 16, 1);
}

export function largeIcon(name: IconName): Sprite {
  return new Sprite(ICON_INDEX[name] * 32, 608, 32, 32, 1);
}

export const Sprites = {
  PLAYER: new Sprite(0, 96, 48, 48, 2, true),
  PUNK: new Sprite(0, 144, 48, 48, 2, true),
  FLAMER: new Sprite(0, 192, 48, 48, 2, true),
  SLASHER: new Sprite(0, 240, 48, 48, 2, true),
  SHADOW: new Sprite(0, 288, 48, 48, 2, true),
  AGENT: new Sprite(0, 336, 48, 48, 2, true),
  BRUTE: new Sprite(0, 384, 48, 48, 2, true),
};
