import { Rect, Sprite } from 'wglt';

// Positions in public/graphics.png.
// To use different art, replace the image and update these coordinates.

/** The dialog frame. It is an "auto rect": it stretches while keeping its corners. */
export const DIALOG_RECT = new Rect(0, 64, 24, 24);

/** The frame drawn behind each button slot and tooltip. */
export const SLOT_RECT = new Rect(0, 88, 24, 24);

export const Sprites = {
  HERO: new Sprite(0, 16, 16, 16),
  POTION: new Sprite(128, 16, 16, 16),
  SCROLL: new Sprite(144, 16, 16, 16),
  SWORD: new Sprite(160, 16, 16, 16),
  SHIELD: new Sprite(176, 16, 16, 16),
  BAG: new Sprite(192, 16, 16, 16),
  FIREBALL: new Sprite(128, 32, 16, 16),
  LIGHTNING: new Sprite(128, 48, 16, 16),
  /** A 24 frame "clock wipe" overlay for spells that are cooling down. */
  COOLDOWN: new Sprite(0, 160, 16, 16, 24),
};
