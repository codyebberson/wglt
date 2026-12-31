import { AppState, type GraphicsApp } from 'wglt';
import { CENTER_X } from './constants';
import { drawShadowedCenteredString } from './draw';
import { Palette } from './palette';

/** The title screen, with the controls. */
export class TitleScreen extends AppState<GraphicsApp> {
  readonly title: string;
  readonly helpLines: readonly string[];
  readonly onStart: () => void;

  constructor(app: GraphicsApp, title: string, helpLines: readonly string[], onStart: () => void) {
    super(app);
    this.title = title;
    this.helpLines = helpLines;
    this.onStart = onStart;
  }

  update(): void {
    const app = this.app;
    drawShadowedCenteredString(app, CENTER_X, 48, this.title, Palette.WHITE, Palette.BLUE, 4);

    for (let i = 0; i < this.helpLines.length; i++) {
      drawShadowedCenteredString(
        app,
        CENTER_X,
        160 + 16 * i,
        this.helpLines[i],
        Palette.LIGHT_GRAY
      );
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
