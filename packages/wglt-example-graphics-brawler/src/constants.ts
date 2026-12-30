import { Font, Rect, Sprite } from 'wglt';

export const WIDTH = 960;
export const HEIGHT = 512;
export const CENTER_X = WIDTH / 2;
export const CENTER_Y = HEIGHT / 2;
export const MAP_WIDTH = 16;
export const MAP_HEIGHT = 16;
export const TILE_SIZE = 32;
export const SHEET_SIZE = 1024;
export const MAX_ACTORS = 256;

export const FONT = Font.createMonospaced(0, 0, 8, 8);

/** A solid white square in the sprite sheet, stretched and tinted to draw filled rectangles. */
export const WHITE_RECT = new Rect(1008, 0, 16, 16);

/** Sprite sheet sources for the GUI theme. */
export const DIALOG_RECT = new Rect(0, 432, 48, 48);
export const BUTTON_SLOT_RECT = new Rect(96, 432, 24, 24);

export const Sprites = {
  // User interface
  COOLDOWN: new Sprite(0, 704, 16, 16, 24),

  // Ability icons
  KICK_ICON: new Sprite(32, 672, 16, 16, 1),
  THROW_ICON: new Sprite(192, 672, 16, 16, 1),
  SHADOW_STRIKE_ICON: new Sprite(384, 672, 16, 16, 1),

  // Actors
  PLAYER: new Sprite(0, 96, 48, 48, 2, true),
  PUNK: new Sprite(0, 144, 48, 48, 2, true),
  FLAMER: new Sprite(0, 192, 48, 48, 2, true),
  SLASHER: new Sprite(0, 240, 48, 48, 2, true),
  SHADOW: new Sprite(0, 288, 48, 48, 2, true),
  AGENT: new Sprite(0, 336, 48, 48, 2, true),
  BRUTE: new Sprite(0, 384, 48, 48, 2, true),
};
