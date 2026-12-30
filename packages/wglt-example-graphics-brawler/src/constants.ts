import { Font, Rect, Sprite } from 'wglt';

export const WIDTH = 960;
export const HEIGHT = 512;
export const CENTER_X = Math.floor(WIDTH / 2);
export const CENTER_Y = Math.floor(HEIGHT / 2);
export const MAP_WIDTH = 16;
export const MAP_HEIGHT = 16;
export const TILE_SIZE = 32;
export const MAX_ENTITIES = 1024;

export const FONT = Font.createMonospaced(0, 0, 8, 8);

export const BLACKOUT = new Rect(0, 32, 16, 16);

export const Sprites = {
  // User interface
  TARGET: new Sprite(0, 48, 16, 16),
  COOLDOWN: new Sprite(0, 704, 16, 16, 24),
  BAG: new Sprite(192, 16, 16, 16),
  STAIRS: new Sprite(224, 16, 16, 16, 1),

  // Icons
  PUNCH_ICON_16x16: new Sprite(0, 672, 16, 16, 1),
  KICK_ICON_16x16: new Sprite(32, 672, 16, 16, 1),
  SHADOW_STRIKE_ICON_16x16: new Sprite(384, 672, 16, 16, 1),

  // Abilities
  CONFUSE_ICON: new Sprite(128, 32, 16, 16, 3),
  FIREBALL_ANIMATION: new Sprite(128, 32, 16, 16, 3, false),
  EXPLOSION_ANIMATION: new Sprite(176, 32, 16, 16, 4, false, 4),
  HEALTH_POTION: new Sprite(128, 16, 16, 16, 1),
  LIGHTNING_ICON: new Sprite(128, 32, 16, 16, 3),

  // Actors
  PLAYER: new Sprite(0, 96, 48, 48, 2, true),
  PUNK: new Sprite(0, 144, 48, 48, 2, true),
  FLAMER: new Sprite(0, 192, 48, 48, 2, true),
  SLASHER: new Sprite(0, 240, 48, 48, 2, true),
  SHADOW: new Sprite(0, 288, 48, 48, 2, true),
  AGENT: new Sprite(0, 336, 48, 48, 2, true),
  BRUTE: new Sprite(0, 384, 48, 48, 2, true),
};
