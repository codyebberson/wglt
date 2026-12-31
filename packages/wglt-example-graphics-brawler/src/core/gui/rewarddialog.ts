import {
  Component,
  Dialog,
  type GraphicsApp,
  type GUI,
  getKeyForDigit,
  type Key,
  Rect,
} from 'wglt';
import { BUTTON_SLOT_RECT, CENTER_X, CENTER_Y, DIALOG_RECT } from '../constants';
import { drawShadowedCenteredString, fillRect, wrapText } from '../draw';
import { Palette } from '../palette';
import type { Reward } from '../rewards';

const CARD_WIDTH = 184;
const CARD_HEIGHT = 136;
const CARD_GAP = 8;
const PADDING = 12;
const TITLE_HEIGHT = 28;
const HINT_HEIGHT = 18;
const LINE_HEIGHT = 10;
/** Characters per line on a card, with the 8 pixel wide font. */
const MAX_CHARS = Math.floor((CARD_WIDTH - 8) / 8);

/**
 * A modal dialog that offers a few rewards as cards.
 * The player picks one by clicking it or pressing its number key.
 * Nothing behind the dialog gets input while it is open.
 */
export class RewardDialog extends Dialog {
  constructor(rewards: readonly Reward[], onChoose: (reward: Reward) => void) {
    const width = rewards.length * CARD_WIDTH + (rewards.length - 1) * CARD_GAP + 2 * PADDING;
    const height = TITLE_HEIGHT + CARD_HEIGHT + HINT_HEIGHT + 2 * PADDING;
    super(new Rect(CENTER_X - width / 2, CENTER_Y - height / 2, width, height));
    this.closeOnClickOutside = false;
    this.closeOnEscape = false;

    rewards.forEach((reward, i) => {
      const rect = new Rect(
        PADDING + i * (CARD_WIDTH + CARD_GAP),
        PADDING + TITLE_HEIGHT,
        CARD_WIDTH,
        CARD_HEIGHT
      );
      this.addChild(new RewardCard(rect, reward, getKeyForDigit(i + 1), i + 1, onChoose));
    });
  }

  handleInput(): boolean {
    super.handleInput();
    // Modal: keep all input from reaching the game and the GUI behind
    return true;
  }

  render(gui: GUI<GraphicsApp>): void {
    const app = gui.context;
    const rect = this.screenRect;
    app.drawAutoRect(DIALOG_RECT, rect);
    drawShadowedCenteredString(
      app,
      rect.x + rect.width / 2,
      rect.y + PADDING,
      'CHOOSE A REWARD',
      Palette.YELLOW,
      Palette.BLACK,
      2
    );
    gui.drawChildren(this);
    const hint = `CLICK A CARD, OR PRESS 1-${this.children.length}`;
    app.drawCenteredString(
      rect.x + rect.width / 2,
      rect.y2 - PADDING - 8,
      hint,
      Palette.LIGHT_GRAY
    );
  }
}

class RewardCard extends Component {
  readonly reward: Reward;
  readonly key: Key;
  readonly number: number;
  readonly onChoose: (reward: Reward) => void;

  constructor(
    rect: Rect,
    reward: Reward,
    key: Key,
    number: number,
    onChoose: (reward: Reward) => void
  ) {
    super(rect);
    this.reward = reward;
    this.key = key;
    this.number = number;
    this.onChoose = onChoose;
  }

  handleInput(): boolean {
    const app = this.root?.context;
    if (!app) {
      return false;
    }
    const mouse = app.mouse;
    if (
      app.keyboard.isKeyPressed(this.key) ||
      (this.screenRect.contains(mouse) && mouse.isClicked())
    ) {
      this.onChoose(this.reward);
      return true;
    }
    return false;
  }

  render(gui: GUI<GraphicsApp>): void {
    const app = gui.context;
    const rect = this.screenRect;
    const cx = rect.x + rect.width / 2;
    app.drawAutoRect(BUTTON_SLOT_RECT, rect);

    if (rect.contains(app.mouse)) {
      // Highlight border
      fillRect(app, rect.x, rect.y, rect.width, 2, Palette.YELLOW);
      fillRect(app, rect.x, rect.y2 - 2, rect.width, 2, Palette.YELLOW);
      fillRect(app, rect.x, rect.y, 2, rect.height, Palette.YELLOW);
      fillRect(app, rect.x2 - 2, rect.y, 2, rect.height, Palette.YELLOW);
    }

    app.drawString(rect.x + 6, rect.y + 6, this.number.toString(), Palette.LIGHT_GRAY);
    const icon = this.reward.icon;
    icon.draw(app, (cx - icon.width / 2) | 0, rect.y + 8);

    let y = rect.y + 8 + icon.height + 6;
    for (const line of wrapText(this.reward.name, MAX_CHARS)) {
      app.drawCenteredString(cx, y, line, Palette.YELLOW);
      y += LINE_HEIGHT;
    }
    y += 4;
    for (const text of this.reward.description) {
      for (const line of wrapText(text, MAX_CHARS)) {
        app.drawCenteredString(cx, y, line, Palette.WHITE);
        y += LINE_HEIGHT;
      }
    }
    y += 4;
    for (const text of this.reward.details ?? []) {
      for (const line of wrapText(text, MAX_CHARS)) {
        app.drawCenteredString(cx, y, line, Palette.GREEN);
        y += LINE_HEIGHT;
      }
    }
  }
}
