import { Component, type GraphicsApp, type GUI, Rect } from 'wglt';
import { drawShadowedString } from '../draw';
import type { Game } from '../game';
import { Palette } from '../palette';

/** The player's portrait, score, health, and stats, in the top left corner. */
export class PlayerFrame extends Component {
  readonly game: Game;

  constructor(game: Game) {
    super(new Rect(1, 1, 200, 58));
    this.game = game;
  }

  render(gui: GUI<GraphicsApp>): void {
    const app = gui.context;
    const player = this.game.player;
    const { x, y } = this.rect;
    player.sprite.draw(app, x, y);

    const score = this.game.score.toLocaleString();
    drawShadowedString(app, x + 52, y + 8, score, Palette.YELLOW, Palette.DARK_RED, 2);

    const health = `HP ${player.hp}/${player.maxHp}`;
    drawShadowedString(app, x + 52, y + 28, health, Palette.RED, Palette.DARK_RED, 2);

    const stats = `DAMAGE ${player.damage}   ARMOR ${player.armor}`;
    app.drawString(x + 52, y + 48, stats, Palette.LIGHT_GRAY);
  }
}
