import { ArrayList, ButtonSlotGrid, getKeyForDigit } from 'wglt';
import { Item } from '../item';
import { Talent } from '../talent';
import { ItemShortcutButton } from './itemshortcutbutton';
import { ShortcutButtonSlot } from './shortcutbuttonslot';
import { TalentButton } from './talentbutton';

/** A row of shortcut slots with keys 1, 2, 3, and so on. */
export class ShortcutBar extends ButtonSlotGrid<ShortcutButtonSlot> {
  constructor(x: number, y: number, count: number) {
    super(x, y, {
      columns: count,
      slotWidth: 24,
      slotHeight: 24,
      createSlot: (rect, i) => new ShortcutButtonSlot(rect, getKeyForDigit(i + 1)),
    });
  }

  addTalent(talent: Talent, rightToLeft = false): void {
    if (this.findButton((b) => b instanceof TalentButton && b.talent === talent)) {
      return;
    }
    this.getFreeSlot(rightToLeft)?.addChild(new TalentButton(talent, true));
  }

  addItem(items: ArrayList<Item>, item: Item, rightToLeft = false): void {
    if (
      this.findButton((b) => b instanceof ItemShortcutButton && item.isStackable(b.shortcutItem))
    ) {
      return;
    }
    this.getFreeSlot(rightToLeft)?.addChild(new ItemShortcutButton(items, item));
  }
}
