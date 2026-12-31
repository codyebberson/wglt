import { Font, Rect, Sprite } from 'wglt';

export const WIDTH = 960;
export const HEIGHT = 512;
export const CENTER_X = WIDTH / 2;
export const CENTER_Y = HEIGHT / 2;
export const TILE_SIZE = 32;
export const MAX_ACTORS = 256;

// The core expects these at fixed places in the sprite sheet.
// A game with a different sheet keeps them where they are, or changes them here.

export const FONT = Font.createMonospaced(0, 0, 8, 8);

/** A solid white square, stretched and tinted to draw filled rectangles. */
export const WHITE_RECT = new Rect(1008, 0, 16, 16);

/** GUI theme sources: a 9-slice box for dialogs, and an empty button slot. */
export const DIALOG_RECT = new Rect(0, 432, 48, 48);
export const BUTTON_SLOT_RECT = new Rect(96, 432, 24, 24);

/** The cooldown overlay for talent buttons, from fully covered to uncovered. */
export const COOLDOWN_SPRITE = new Sprite(0, 704, 16, 16, 24);
