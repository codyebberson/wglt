import {
  Button,
  ButtonSlot,
  CgaPalette,
  type Component,
  type GraphicsApp,
  type GUI,
  Message,
  Rect,
} from 'wglt';
import { type Inventory, ItemButton, type ItemKind } from './items';
import { log } from './log';
import { SpellButton } from './spells';

/** A shortcut to a kind of consumable item. It uses the first matching item in the backpack. */
export class ItemShortcutButton extends Button {
  readonly kind: ItemKind;
  readonly inventory: Inventory;

  constructor(kind: ItemKind, inventory: Inventory) {
    super(new Rect(0, 0, 24, 24), kind.sprite);
    this.kind = kind;
    this.inventory = inventory;
    this.draggable = true;
  }

  click(): void {
    const stack = this.inventory.findStack(this.kind);
    if (stack) {
      stack.useOne();
    } else {
      log(`You have no ${this.kind.name}s left.`, CgaPalette.LIGHT_RED);
    }
  }

  decorateTooltip(gui: GUI): Component | undefined {
    return gui.fromMessages([
      new Message(this.kind.name, this.kind.color),
      new Message(`${this.inventory.count(this.kind)} in your backpack`, CgaPalette.WHITE),
      new Message('Drag off the bar to remove', CgaPalette.DARK_GRAY),
    ]);
  }

  /** Shows how many of the item are left, even when that is zero. */
  render(gui: GUI<GraphicsApp>): void {
    this.badge = this.inventory.count(this.kind).toString();
    gui.drawComponent(this, Button);
  }
}

/** Returns whether a component is a shortcut, as opposed to an item or a spellbook spell. */
export function isShortcut(component: Component): boolean {
  return (
    component instanceof ItemShortcutButton ||
    (component instanceof SpellButton && component.shortcut)
  );
}

/**
 * A shortcut bar slot.
 * Shortcuts move and swap between slots, using ButtonSlot's default drop rules.
 * Spells from the spellbook and consumables from the backpack create a new shortcut instead.
 */
export class ShortcutSlot extends ButtonSlot {
  canAccept(button: Button): boolean {
    return isShortcut(button);
  }

  onDrop(source: Component): boolean {
    if (source instanceof SpellButton && !source.shortcut) {
      this.setShortcut(new SpellButton(source.spell, true));
      log(`Added ${source.spell.name} to the shortcut bar.`);
      // Return false so the spell goes back to the spellbook
      return false;
    }

    if (source instanceof ItemButton) {
      if (source.kind.consumable) {
        this.setShortcut(new ItemShortcutButton(source.kind, source.inventory));
        log(`Added ${source.kind.name} to the shortcut bar.`);
      } else {
        log('Only potions and scrolls can go on the shortcut bar.', CgaPalette.LIGHT_RED);
      }
      // Return false so the item goes back to the backpack
      return false;
    }

    return super.onDrop(source);
  }

  /** Puts a new shortcut in this slot, replacing any shortcut already here. */
  setShortcut(button: Button): void {
    const existing = this.button;
    if (existing) {
      this.removeChild(existing);
    }
    this.addChild(button);
  }
}
