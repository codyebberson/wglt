import type { Color, GraphicsApp } from 'wglt';
import { WHITE_RECT } from './constants';
import { Palette } from './palette';

/** Draws a filled rectangle by stretching and tinting a white square from the sprite sheet. */
export function fillRect(
  app: GraphicsApp,
  x: number,
  y: number,
  width: number,
  height: number,
  color: Color
): void {
  const src = WHITE_RECT;
  app.drawImage(x, y, src.x, src.y, src.width, src.height, color, width, height);
}

/** Draws a string with a drop shadow, offset by one pixel per scale step. */
export function drawShadowedString(
  app: GraphicsApp,
  x: number,
  y: number,
  str: string,
  color: Color,
  shadowColor: Color = Palette.BLACK,
  scale = 1
): void {
  app.drawString(x + scale, y + scale, str, shadowColor, scale);
  app.drawString(x, y, str, color, scale);
}

/** Draws a horizontally centered string with a drop shadow. */
export function drawShadowedCenteredString(
  app: GraphicsApp,
  x: number,
  y: number,
  str: string,
  color: Color,
  shadowColor: Color = Palette.BLACK,
  scale = 1
): void {
  app.drawCenteredString(x + scale, y + scale, str, shadowColor, scale);
  app.drawCenteredString(x, y, str, color, scale);
}
