import assert from 'node:assert/strict';
import test from 'node:test';
import { Button } from '../../core/gui/button.ts';
import type { GUI } from '../../core/gui/gui.ts';
import { Rect } from '../../core/rect.ts';
import { Sprite } from '../../core/sprite.ts';
import type { GraphicsApp } from '../graphicsapp.ts';
import { GraphicsButtonRenderer } from './buttonrenderer.ts';

/** Records the strings a renderer draws, using a stand-in for GraphicsApp. */
function renderButton(button: Button): [number, number, string][] {
  const strings: [number, number, string][] = [];
  const app = {
    defaultFont: { lineHeight: 6 },
    drawImage: (): void => undefined,
    drawRightString: (x: number, y: number, str: string): void => void strings.push([x, y, str]),
  } as unknown as GraphicsApp;
  const gui = { context: app } as unknown as GUI<GraphicsApp>;
  button.screenRect.copy(button.rect);
  new GraphicsButtonRenderer().render(gui, button);
  return strings;
}

test('A button badge is drawn in the bottom-right corner', (): void => {
  const button = new Button(new Rect(10, 20, 24, 24), new Sprite(0, 0, 16, 16));
  button.badge = '12';

  // Right edge 10 + 24 - 2; bottom edge 20 + 24, less the line height and 2 pixels of padding
  assert.deepEqual(renderButton(button), [[32, 36, '12']]);
});

test('A button without a badge draws no text', (): void => {
  const button = new Button(new Rect(10, 20, 24, 24), new Sprite(0, 0, 16, 16));
  assert.deepEqual(renderButton(button), []);
});
