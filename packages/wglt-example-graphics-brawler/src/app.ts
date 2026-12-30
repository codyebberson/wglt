import { DefaultGraphicsTheme, GraphicsApp, GUI, MessageLog, Panel, Rect } from 'wglt';
import { KickAbility } from './abilities/kick';
import { LightningAbility } from './abilities/lightning';
import { FireballAbility } from './abilities/molotov';
import { ShadowStrikeAbility } from './abilities/shadowstrike';
import { Player } from './actors/player';
import { FONT, HEIGHT, Sprites, WIDTH } from './constants';
import { Game } from './game';
import { EntityFrames } from './gui/entityframes';
import { ShortcutBar } from './gui/shortcutbar';
import { MainMenu } from './mainmenu';
import { createMap } from './mapgen';
import { Palette } from './palette';
import { Talent } from './talent';
import { initWave } from './waves';

const dialogSourceRect = new Rect(0, 432, 48, 48);
const buttonSlotRect = new Rect(96, 432, 24, 24);

export class App extends GraphicsApp {
  readonly gui: GUI<App>;
  readonly mainMenu: MainMenu;
  seed: number;
  game?: Game;

  constructor() {
    super('canvas', WIDTH, HEIGHT, { defaultFont: FONT });

    this.gui = new GUI(this);
    this.gui.setTheme(new DefaultGraphicsTheme({ font: FONT, dialogSourceRect, buttonSlotRect }));

    this.mainMenu = new MainMenu(this, this.gui, () => {
      this.state = this.game = this.startGame();
    });

    this.seed = 0;
    this.showMainMenu();
  }

  showMainMenu(): void {
    this.state = this.mainMenu;
  }

  startGame(): Game {
    const game = new Game(this, this.gui);

    const player = new Player(game, 30, 20);
    game.player = player;

    game.messageLog = new MessageLog(new Rect(1, HEIGHT - 50, 100, 50));
    this.gui.addChild(game.messageLog);
    game.log('FIGHT!', Palette.RED);

    const playerStats = new Panel(new Rect(1, 1, 100, 20));
    playerStats.render = (): void => {
      Sprites.PLAYER.draw(this, 0, 0);

      let x = 52;
      let y = 8;

      const scoreStr = game.score.toLocaleString();
      this.drawString(x + 1, y + 1, scoreStr, Palette.DARK_RED, 2.0);
      this.drawString(x, y, scoreStr, Palette.YELLOW, 2.0);
      x += 0;
      y += 20;

      const healthStr = `HP ${player.hp}/${player.maxHp}`;
      this.drawString(x + 1, y + 1, healthStr, Palette.DARK_RED, 2.0);
      this.drawString(x, y, healthStr, Palette.RED, 2.0);
      x += 0;
      y += 20;
    };
    this.gui.addChild(playerStats);

    const shortcutBar = new ShortcutBar(new Rect(0, 70, 1, 1), buttonSlotRect, 10, 2);
    this.gui.addChild(shortcutBar);

    player.inventory.addListener({
      onAdd: (_, item): void => {
        shortcutBar.addItem(player.inventory, item, true);
      },
      onRemove: (_, _talent): void => {},
    });

    player.talents.addListener({
      onAdd: (_, talent): void => {
        shortcutBar.addTalent(talent);
      },
      onRemove: (_, _talent): void => {},
    });

    player.talents.add(new Talent(player, new KickAbility(game)));
    player.talents.add(new Talent(player, new FireballAbility(game)));
    player.talents.add(new Talent(player, new LightningAbility(game)));
    player.talents.add(new Talent(player, new ShadowStrikeAbility(game)));

    const entityFrames = new EntityFrames(game);
    this.gui.addChild(entityFrames);

    createMap(game);
    initWave(game, 0);

    return game;
  }
}
