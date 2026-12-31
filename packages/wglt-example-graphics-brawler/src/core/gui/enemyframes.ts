import { Component, type GraphicsApp, type GUI, Rect } from 'wglt';
import { HEIGHT, WIDTH } from '../constants';
import { drawShadowedString, fillRect } from '../draw';
import type { Enemy } from '../enemy';
import type { Game } from '../game';
import { Palette } from '../palette';

const PANEL_WIDTH = 200;
const FRAME_HEIGHT = 50;
const HEALTH_BAR_WIDTH = 38;

/** The level number, and a portrait, health bar, and status for each enemy, down the right side. */
export class EnemyFrames extends Component {
  readonly game: Game;

  constructor(game: Game) {
    super(new Rect(WIDTH - PANEL_WIDTH, 0, PANEL_WIDTH, HEIGHT));
    this.game = game;
  }

  render(gui: GUI<GraphicsApp>): void {
    const app = gui.context;
    const enemies = this.game.getEnemies();
    const x = this.rect.x;
    let y = 8;

    const levelStr = `${this.game.scenario.levelName} ${this.game.levelIndex + 1}`;
    drawShadowedString(app, x, y, levelStr, Palette.LIGHT_GRAY, Palette.DARK_GRAY, 2);
    y += 20;
    app.drawString(x, y, `REMAINING: ${enemies.length}`, Palette.LIGHT_GRAY);
    y += 30;

    // When there are more enemies than fit, the last row says how many are hidden
    const rows = Math.floor((this.rect.height - y) / FRAME_HEIGHT);
    const shown = enemies.length > rows ? rows - 1 : enemies.length;
    for (let i = 0; i < shown; i++) {
      this.drawEnemy(app, enemies[i], x, y);
      y += FRAME_HEIGHT;
    }
    if (shown < enemies.length) {
      app.drawString(x, y + 10, `+${enemies.length - shown} MORE`, Palette.LIGHT_GRAY);
    }
  }

  private drawEnemy(app: GraphicsApp, enemy: Enemy, x: number, y: number): void {
    enemy.sprite.draw(app, x, y);
    app.drawString(x + 50, y + 10, enemy.name, Palette.YELLOW);

    const healthWidth = Math.round((HEALTH_BAR_WIDTH * enemy.hp) / enemy.maxHp);
    fillRect(app, x + 50, y + 22, HEALTH_BAR_WIDTH, 7, Palette.DARK_GRAY);
    fillRect(app, x + 50, y + 22, healthWidth, 7, Palette.MEDIUM_GREEN);
    app.drawString(x + 54 + HEALTH_BAR_WIDTH, y + 22, `${enemy.hp}/${enemy.maxHp}`, Palette.WHITE);

    const status = enemy.ai?.status;
    if (status) {
      app.drawString(x + 50, y + 33, status, Palette.ORANGE);
    }
  }
}
