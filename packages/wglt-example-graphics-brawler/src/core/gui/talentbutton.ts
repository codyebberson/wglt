import { Button, type Component, type GraphicsApp, type GUI, Rect } from 'wglt';
import { type Ability, describeAbility } from '../ability';
import { BUTTON_SLOT_RECT, COOLDOWN_SPRITE } from '../constants';
import { drawShadowedCenteredString } from '../draw';
import { Palette } from '../palette';
import type { Talent } from '../talent';

/** A button that uses a talent, with a cooldown overlay and countdown. */
export class TalentButton extends Button {
  readonly talent: Talent;
  /** The ability the cached tooltip describes. An upgrade changes the talent's ability. */
  private tooltipAbility?: Ability;

  constructor(talent: Talent) {
    super(new Rect(0, 0, BUTTON_SLOT_RECT.width, BUTTON_SLOT_RECT.height), talent.ability.icon);
    this.talent = talent;
    this.draggable = true;
  }

  click(): void {
    this.talent.use();
  }

  decorateTooltip(gui: GUI): Component | undefined {
    if (!this.tooltip || this.tooltipAbility !== this.talent.ability) {
      this.tooltip = gui.fromMessages(describeAbility(this.talent.ability));
      this.tooltipAbility = this.talent.ability;
    }
    return this.tooltip;
  }

  render(gui: GUI<GraphicsApp>): void {
    gui.drawComponent(this, Button);

    const talent = this.talent;
    if (talent.cooldown <= 0) {
      return;
    }

    // The overlay sprite has one frame per step, from fully covered to uncovered
    const app = gui.context;
    const rect = this.screenRect;
    const sprite = COOLDOWN_SPRITE;
    const progress = 1 - talent.cooldown / talent.ability.cooldown;
    const frame = Math.min(sprite.frames - 1, Math.floor(progress * sprite.frames));
    const x = (rect.x + (rect.width - sprite.width) / 2) | 0;
    const y = (rect.y + (rect.height - sprite.height) / 2) | 0;
    sprite.draw(app, x, y, false, frame);

    const cx = (rect.x + rect.width / 2) | 0;
    const cy = (rect.y + rect.height / 2) | 0;
    drawShadowedCenteredString(app, cx, cy - 3, talent.cooldown.toString(), Palette.WHITE);
  }
}
