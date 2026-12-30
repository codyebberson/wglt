import { CgaPalette, Dialog, Label, Rect } from 'wglt';

/**
 * A dialog with a visible title that stays open while you use the rest of the screen.
 * The windows are shown and hidden with buttons and keys instead.
 */
export class Window extends Dialog {
  constructor(rect: Rect, title: string) {
    super(rect, title);
    this.closeOnClickOutside = false;
    this.closeOnEscape = false;
    this.addChild(new Label(new Rect(6, 5, rect.width - 12, 8), title, CgaPalette.YELLOW));
  }
}
