import { type Button, ButtonSlot, ButtonSlotGrid, getKeyForDigit } from 'wglt';
import { BUTTON_SLOT_RECT } from '../constants';
import type { Talent } from '../talent';
import { TalentButton } from './talentbutton';

/** A shortcut slot for talents. Talent buttons move and swap between slots when dragged. */
class TalentSlot extends ButtonSlot {
  canAccept(button: Button): boolean {
    return button instanceof TalentButton;
  }
}

/** A column of talent slots, with shortcut keys 1 through 9, then 0. */
export class ShortcutBar extends ButtonSlotGrid<TalentSlot> {
  constructor(x: number, y: number, count: number) {
    super(x, y, {
      columns: 1,
      rows: count,
      slotWidth: BUTTON_SLOT_RECT.width,
      slotHeight: BUTTON_SLOT_RECT.height,
      createSlot: (rect, i) => new TalentSlot(rect, getKeyForDigit((i + 1) % 10)),
    });
  }

  addTalent(talent: Talent): void {
    this.getFreeSlot()?.addChild(new TalentButton(talent));
  }
}
