import { DefaultGraphicsTheme, GraphicsApp, GUI } from 'wglt';
import { BUTTON_SLOT_RECT, DIALOG_RECT, FONT, HEIGHT, WIDTH } from './constants';
import { Game } from './game';
import { EnemyFrames } from './gui/enemyframes';
import { PlayerFrame } from './gui/playerframe';
import { ShortcutBar } from './gui/shortcutbar';
import type { Scenario } from './scenario';
import { TitleScreen } from './titlescreen';

export class App extends GraphicsApp {
  readonly scenario: Scenario;
  readonly gui: GUI<App>;
  readonly titleScreen: TitleScreen;

  constructor(scenario: Scenario) {
    super('canvas', WIDTH, HEIGHT, { defaultFont: FONT });
    this.scenario = scenario;

    this.gui = new GUI(this);
    this.gui.setTheme(
      new DefaultGraphicsTheme({
        font: FONT,
        dialogSourceRect: DIALOG_RECT,
        buttonSlotRect: BUTTON_SLOT_RECT,
      })
    );

    this.titleScreen = new TitleScreen(this, scenario.title, scenario.helpLines, () =>
      this.startGame()
    );
    this.showTitleScreen();
  }

  showTitleScreen(): void {
    this.gui.removeAllChildren();
    this.state = this.titleScreen;
  }

  private startGame(): void {
    const game = new Game(this, this.scenario);
    const talents = game.player.talents;

    // Put starting abilities on the shortcut bar, and new ones as the player learns them
    const shortcutBar = new ShortcutBar(1, 70, 10);
    for (const talent of talents) {
      shortcutBar.addTalent(talent);
    }
    talents.addListener({
      onAdd: (_, talent): void => shortcutBar.addTalent(talent),
      onRemove: (): void => {},
    });

    this.gui.addChild(new PlayerFrame(game));
    this.gui.addChild(new EnemyFrames(game));
    this.gui.addChild(shortcutBar);
    this.gui.addChild(game.messageLog);
    this.state = game;
  }
}
