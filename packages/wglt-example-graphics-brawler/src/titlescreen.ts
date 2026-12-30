import { AppState, type GraphicsApp } from 'wglt';
import { CENTER_X } from './constants';
import { drawShadowedCenteredString } from './draw';
import { Palette } from './palette';

const TITLE = 'L@ST ROUND';

const HELP_LINES = [
  'ARROWS, NUMPAD, OR VI KEYS: MOVE AND PUNCH',
  'SPACE: WAIT A TURN',
  'CLICK: WALK THERE',
  '1, 2, 3 OR CLICK AN ICON: USE AN ABILITY',
  'THEN ENTER OR CLICK TO CHOOSE A TARGET, ESCAPE TO CANCEL',
  'DRAG ICONS TO REARRANGE THEM',
];

/** The title screen, with the controls. */
export class TitleScreen extends AppState<GraphicsApp> {
  readonly onStart: () => void;

  constructor(app: GraphicsApp, onStart: () => void) {
    super(app);
    this.onStart = onStart;
  }

  update(): void {
    const app = this.app;
    drawShadowedCenteredString(app, CENTER_X, 48, TITLE, Palette.WHITE, Palette.BLUE, 4);

    for (let i = 0; i < HELP_LINES.length; i++) {
      drawShadowedCenteredString(app, CENTER_X, 160 + 16 * i, HELP_LINES[i], Palette.LIGHT_GRAY);
    }

    // Blink the prompt twice a second
    if (Math.floor(Date.now() / 500) % 2 === 0) {
      drawShadowedCenteredString(
        app,
        CENTER_X,
        330,
        'PRESS ENTER OR CLICK TO START',
        Palette.YELLOW,
        Palette.BLACK,
        2
      );
    }

    if (app.keyboard.isEnterKeyPressed() || app.mouse.isClicked()) {
      this.onStart();
    }
  }
}
