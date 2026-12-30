import { Container, GUI, Pico8Palette, Rect } from 'wglt';
import { Fighter } from '../actors/fighter';
import type { App } from '../app';
import type { Game } from '../game';
import { Palette } from '../palette';

export class EntityFrames extends Container {
  readonly game: Game;

  constructor(game: Game) {
    super(new Rect(760, 0, 200, 512));
    this.game = game;
  }

  render(gui: GUI<App>): void {
    const app = gui.context;
    const game = app.game;
    if (!game) {
      return;
    }

    const entities = game.entities;
    const rect = new Rect(4, 8, 80, 40);
    rect.x = app.width - 200;

    const waveStr = `WAVE ${game.waveIndex + 1}`;
    app.drawString(rect.x + 2, rect.y + 2, waveStr, Palette.DARK_GRAY, 2.0);
    app.drawString(rect.x, rect.y, waveStr, Palette.LIGHT_GRAY, 2.0);
    rect.y += 20;

    const remainingStr = `REMAINING: ${game.getRemainingCount()}`;
    app.drawString(rect.x, rect.y, remainingStr, Palette.LIGHT_GRAY);
    rect.y += 30;

    for (let i = 0; i < entities.length; i++) {
      const entity = entities.get(i);
      if (entity === game.player || !(entity instanceof Fighter)) {
        continue;
      }
      const actor = entity as Fighter;
      if (actor.hp <= 0 || actor.visibleDuration < 0) {
        continue;
      }

      this.drawEntity(app, actor, rect);
      rect.y += 50;
    }
  }

  private drawEntity(app: App, actor: Fighter, rect: Rect): void {
    const nameColor = Pico8Palette.YELLOW;
    actor.sprite.draw(app, rect.x, rect.y);
    app.drawString(rect.x + 50, rect.y + 10, actor.name, nameColor);
    const healthWidth = Math.round((38.0 * actor.hp) / actor.maxHp);
    app.drawImage(
      rect.x + 50,
      rect.y + 22,
      1008,
      0,
      16,
      16,
      Pico8Palette.MEDIUM_GREEN,
      healthWidth,
      7
    );
    app.drawString(rect.x + 50, rect.y + 22, `${actor.hp}/${actor.maxHp}`, Pico8Palette.WHITE);
    app.drawString(rect.x + 50, rect.y + 34, `${actor.x}, ${actor.y}`, Palette.LIGHT_GRAY);
  }
}
