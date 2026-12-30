import { Rect } from '../../core/rect.ts';
import { Component } from './component.ts';
import { Panel } from './panel.ts';

/**
 * A panel with a title, such as a menu, a prompt, or an inventory window.
 * By default a dialog closes when the user clicks outside it or presses Escape.
 * Turn those off for a window that stays open while the user works with the rest of the screen.
 *
 * @example
 * ```typescript
 * const inventory = new Dialog(new Rect(10, 10, 120, 80), 'Inventory');
 * inventory.closeOnClickOutside = false;
 * inventory.closeOnEscape = false;
 * gui.addChild(inventory);
 * ```
 */
export class Dialog extends Panel {
  title?: string;
  /** Whether the dialog closes when the user clicks outside it. Default is true. */
  closeOnClickOutside = true;
  /** Whether the dialog closes when the user presses Escape. Default is true. */
  closeOnEscape = true;

  constructor(rect: Rect, title?: string, ...children: Component[]) {
    super(rect);
    this.title = title;
    if (children) {
      for (const child of children) {
        this.addChild(child);
      }
    }
  }

  handleInput(): boolean {
    const app = this.root?.context;
    if (!app) {
      return false;
    }

    if (this.closeOnEscape && app.keyboard.isEscapeKeyPressed()) {
      this.visible = false;
      return true;
    }

    if (this.handleChildrenInput()) {
      return true;
    }

    const mouse = app.mouse;
    if (this.screenRect.contains(mouse)) {
      // Keep clicks on the dialog from reaching components behind it
      return mouse.buttons.get(0).down || mouse.isClicked();
    }

    if (this.closeOnClickOutside && mouse.isClicked()) {
      this.visible = false;
      return true;
    }

    return false;
  }

  close(): void {
    if (this.parent) {
      this.parent.removeChild(this);
    }
  }
}
