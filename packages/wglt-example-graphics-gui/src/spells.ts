import {
  Button,
  CgaPalette,
  type Color,
  type Component,
  type GraphicsApp,
  type GUI,
  Message,
  Rect,
  type Sprite,
} from 'wglt';
import { log } from './log';
import { Sprites } from './sprites';

export interface Spell {
  readonly name: string;
  readonly sprite: Sprite;
  readonly color: Color;
  readonly description: string;
  readonly cooldownMs: number;
  /** The time when the spell can be cast again. Shared by the spellbook and its shortcuts. */
  readyAt: number;
}

export const Spells: Spell[] = [
  {
    name: 'Fireball',
    sprite: Sprites.FIREBALL,
    color: CgaPalette.ORANGE,
    description: 'Burns one enemy for 12 damage',
    cooldownMs: 3000,
    readyAt: 0,
  },
  {
    name: 'Lightning',
    sprite: Sprites.LIGHTNING,
    color: CgaPalette.YELLOW,
    description: 'Strikes the nearest enemy for 20 damage',
    cooldownMs: 6000,
    readyAt: 0,
  },
];

/**
 * A spell, either in the spellbook or as a shortcut on the shortcut bar.
 * Dragging a spell out of the spellbook creates a shortcut instead of moving it.
 */
export class SpellButton extends Button {
  readonly spell: Spell;
  readonly shortcut: boolean;

  constructor(spell: Spell, shortcut: boolean) {
    super(new Rect(0, 0, 24, 24), spell.sprite);
    this.spell = spell;
    this.shortcut = shortcut;
    this.draggable = true;
  }

  click(): void {
    const spell = this.spell;
    const now = performance.now();
    if (now < spell.readyAt) {
      log(`${spell.name} is not ready yet.`, CgaPalette.LIGHT_RED);
      return;
    }
    spell.readyAt = now + spell.cooldownMs;
    log(`You cast ${spell.name}!`, spell.color);
  }

  decorateTooltip(gui: GUI): Component | undefined {
    const spell = this.spell;
    return gui.fromMessages([
      new Message(spell.name, spell.color),
      new Message(spell.description, CgaPalette.WHITE),
      new Message(`Cooldown: ${spell.cooldownMs / 1000} seconds`, CgaPalette.LIGHT_GRAY),
      new Message(
        this.shortcut ? 'Drag off the bar to remove' : 'Drag to the shortcut bar',
        CgaPalette.DARK_GRAY
      ),
    ]);
  }

  /** Draws the normal button, then a cooldown overlay with the seconds remaining. */
  render(gui: GUI<GraphicsApp>): void {
    gui.drawComponent(this, Button);

    const remaining = this.spell.readyAt - performance.now();
    if (remaining <= 0) {
      return;
    }

    const app = gui.context;
    const overlay = Sprites.COOLDOWN;
    const progress = 1 - remaining / this.spell.cooldownMs;
    const frame = Math.min(overlay.frames - 1, Math.floor(progress * overlay.frames));
    const rect = this.screenRect;
    const x = rect.x + ((rect.width - overlay.width) >> 1);
    const y = rect.y + ((rect.height - overlay.height) >> 1);
    app.drawImage(
      x,
      y,
      overlay.x + frame * overlay.width,
      overlay.y,
      overlay.width,
      overlay.height
    );

    const seconds = Math.ceil(remaining / 1000).toString();
    const cx = rect.x + (rect.width >> 1);
    const cy = rect.y + (rect.height >> 1) - 3;
    app.drawCenteredString(cx + 1, cy + 1, seconds, CgaPalette.BLACK);
    app.drawCenteredString(cx, cy, seconds, CgaPalette.WHITE);
  }
}
