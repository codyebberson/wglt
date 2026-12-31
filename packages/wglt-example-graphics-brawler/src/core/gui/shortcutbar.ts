import {
  type Button,
  ButtonSlot,
  ButtonSlotGrid,
  type GraphicsApp,
  type GUI,
  getKeyForDigit,
} from 'wglt';
import { describeRangeAndCooldown } from '../ability';
import { BUTTON_SLOT_RECT } from '../constants';
import { Palette } from '../palette';
import type { Talent } from '../talent';
import { TalentButton } from './talentbutton';

/** Space between slots, leaving room for three lines of text beside each one. */
const SLOT_SPACING = 14;
/** Gap between a slot and its text. */
const TEXT_GAP = 6;
const LINE_HEIGHT = 10;

/** A shortcut slot for talents. Talent buttons move and swap between slots when dragged. */
class TalentSlot extends ButtonSlot {
  canAccept(button: Button): boolean {
    return button instanceof TalentButton;
  }
}

/**
 * A column of talent slots, with shortcut keys 1 through 9, then 0.
 * Beside each talent: its name, description, and range and cooldown, or turns until ready.
 */
export class ShortcutBar extends ButtonSlotGrid<TalentSlot> {
  constructor(x: number, y: number, count: number) {
    super(x, y, {
      columns: 1,
      rows: count,
      slotWidth: BUTTON_SLOT_RECT.width,
      slotHeight: BUTTON_SLOT_RECT.height,
      spacing: SLOT_SPACING,
      createSlot: (rect, i) => new TalentSlot(rect, getKeyForDigit((i + 1) % 10)),
    });
  }

  addTalent(talent: Talent): void {
    this.getFreeSlot()?.addChild(new TalentButton(talent));
  }

  render(gui: GUI<GraphicsApp>): void {
    gui.drawChildren(this);

    const app = gui.context;
    for (const slot of this.slots) {
      const button = slot.button;
      if (!(button instanceof TalentButton) || button === gui.dragElement) {
        continue;
      }
      const ability = button.talent.ability;
      const rect = slot.screenRect;
      const x = rect.x2 + TEXT_GAP;
      const y = rect.y - 3;
      app.drawString(x, y, ability.name, Palette.YELLOW);
      app.drawString(x, y + LINE_HEIGHT, ability.description, Palette.LIGHT_GRAY);
      const cooldown = button.talent.cooldown;
      if (cooldown > 0) {
        const turns = cooldown === 1 ? 'TURN' : 'TURNS';
        app.drawString(x, y + 2 * LINE_HEIGHT, `READY IN ${cooldown} ${turns}`, Palette.ORANGE);
      } else {
        app.drawString(x, y + 2 * LINE_HEIGHT, describeRangeAndCooldown(ability), Palette.GREEN);
      }
    }
  }
}
