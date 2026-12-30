import { DefaultGraphicsTheme, GraphicsApp, GUI } from 'wglt';
import { BUTTON_SLOT_RECT, DIALOG_RECT, FONT, HEIGHT, WIDTH } from './constants';
import { Game } from './game';
import { EnemyFrames } from './gui/enemyframes';
import { PlayerFrame } from './gui/playerframe';
import { ShortcutBar } from './gui/shortcutbar';
import { TitleScreen } from './titlescreen';

export class App extends GraphicsApp {
  readonly gui: GUI<App>;
  readonly titleScreen: TitleScreen;

  constructor() {
    super('canvas', WIDTH, HEIGHT, { defaultFont: FONT });

    this.gui = new GUI(this);
    this.gui.setTheme(
      new DefaultGraphicsTheme({
        font: FONT,
        dialogSourceRect: DIALOG_RECT,
        buttonSlotRect: BUTTON_SLOT_RECT,
      })
    );

    this.titleScreen = new TitleScreen(this, () => this.startGame());
    this.showTitleScreen();
  }

  showTitleScreen(): void {
    this.gui.removeAllChildren();
    this.state = this.titleScreen;
  }

  private startGame(): void {
    const game = new Game(this);

    const shortcutBar = new ShortcutBar(1, 70, 10);
    for (let i = 0; i < game.player.talents.length; i++) {
      shortcutBar.addTalent(game.player.talents.get(i));
    }

    this.gui.addChild(new PlayerFrame(game));
    this.gui.addChild(new EnemyFrames(game));
    this.gui.addChild(shortcutBar);
    this.gui.addChild(game.messageLog);
    this.state = game;
  }
}
