import { Button, ButtonSlot, Component } from 'wglt';
import { ItemButton } from './itembutton';
import { ItemShortcutButton } from './itemshortcutbutton';
import { TalentButton } from './talentbutton';

/** Returns whether a component is a shortcut, as opposed to an inventory item or a talent. */
export function isShortcut(component: Component): boolean {
  return (
    component instanceof ItemShortcutButton ||
    (component instanceof TalentButton && component.shortcut)
  );
}

/**
 * A shortcut bar slot.
 * Shortcuts move and swap between slots, using ButtonSlot's default drop rules.
 * Inventory items and talents create a new shortcut instead, replacing any shortcut here.
 */
export class ShortcutButtonSlot extends ButtonSlot {
  canAccept(button: Button): boolean {
    return isShortcut(button);
  }

  onDrop(source: Component): boolean {
    if (source instanceof ItemButton) {
      this.setShortcut(new ItemShortcutButton(source.containerItems, source.stackItems.get(0)));
      // Return false so the item goes back to the inventory
      return false;
    }

    if (source instanceof TalentButton && !source.shortcut) {
      this.setShortcut(new TalentButton(source.talent, true));
      // Return false so the talent stays where it was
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
