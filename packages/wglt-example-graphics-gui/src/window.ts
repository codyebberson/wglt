import { CgaPalette, Dialog, Label, Rect } from 'wglt';

/**
 * A window that stays open while you use the rest of the screen.
 * Dialog closes when you click outside it or press Escape, which suits menus and prompts.
 * Here the windows are toggled with buttons and keys instead.
 */
export class Window extends Dialog {
  constructor(rect: Rect, title: string) {
    super(rect, title);
    this.addChild(new Label(new Rect(6, 5, rect.width - 12, 8), title, CgaPalette.YELLOW));
  }

  handleInput(): boolean {
    if (this.handleChildrenInput()) {
      return true;
    }
    // Keep clicks on the window background from reaching whatever is behind it
    const mouse = this.root?.context.mouse;
    return !!mouse && mouse.buttons.get(0).down && this.screenRect.contains(mouse);
  }
}
