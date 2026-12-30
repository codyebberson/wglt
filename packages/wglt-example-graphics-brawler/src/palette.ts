import { fromRgb } from 'wglt';

export const Palette = {
  BLACK: fromRgb(0, 0, 0),
  WHITE: fromRgb(254, 254, 254),
  RED: fromRgb(255, 0, 0),
  GREEN: fromRgb(0, 255, 0),
  MEDIUM_GREEN: fromRgb(0x00, 0x87, 0x51),
  BLUE: fromRgb(0, 0, 255),
  YELLOW: fromRgb(255, 255, 0),
  ORANGE: fromRgb(0xff, 0xaa, 0x00),
  LIGHT_GRAY: fromRgb(0xaa, 0xaa, 0xaa),
  GRAY: fromRgb(0x80, 0x80, 0x80),
  DARK_GRAY: fromRgb(0x55, 0x55, 0x55),
  DARK_RED: fromRgb(0x88, 0x00, 0x00),
};
