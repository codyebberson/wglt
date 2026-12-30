import { Button, Component, GraphicsApp, GUI, Rect } from 'wglt';
import { Palette } from '../palette';
import { Sprites } from '../sprites';
import { Talent } from '../talent';

export class TalentButton extends Button {
  readonly talent: Talent;
  readonly shortcut: boolean;

  constructor(talent: Talent, shortcut?: boolean) {
    super(new Rect(0, 0, 24, 24), talent.ability.sprite);
    this.talent = talent;
    this.shortcut = !!shortcut;
    this.draggable = true;
  }

  click(): void {
    this.talent.use();
  }

  decorateTooltip(gui: GUI): Component | undefined {
    if (!this.tooltip) {
      this.tooltip = gui.fromMessages(this.talent.ability.tooltipMessages);
    }
    return this.tooltip;
  }

  render(gui: GUI<GraphicsApp>): void {
    gui.drawComponent(this, Button);

    const app = gui.context;
    const talent = this.talent;
    const rect = this.screenRect;
    const cooldownSprite = Sprites.COOLDOWN;

    if (talent.cooldown > 0 && cooldownSprite) {
      const percent = 1.0 - talent.cooldown / talent.ability.cooldown;
      const frame = Math.min(
        cooldownSprite.frames - 1,
        Math.floor(percent * cooldownSprite.frames)
      );
      const u = cooldownSprite.x + frame * cooldownSprite.width;
      const v = cooldownSprite.y;
      const x = (rect.x + (rect.width - cooldownSprite.width) / 2) | 0;
      const y = (rect.y + (rect.height - cooldownSprite.height) / 2) | 0;
      app.drawImage(x, y, u, v, cooldownSprite.width, cooldownSprite.height);

      const cx = (rect.x + rect.width / 2) | 0;
      const cy = (rect.y + rect.height / 2) | 0;
      app.drawCenteredString(cx + 1, cy - 2, talent.cooldown.toString(), Palette.BLACK);
      app.drawCenteredString(cx, cy - 3, talent.cooldown.toString(), Palette.WHITE);
    }
  }
}
