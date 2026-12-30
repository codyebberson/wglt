import { Container } from '../../core/gui/container.ts';
import { Key } from '../../core/keys.ts';
import { Rect } from '../../core/rect.ts';
import { Button } from './button.ts';
import type { Component } from './component.ts';
import type { GUI } from './gui.ts';

export class ButtonSlot extends Container {
  shortcutKey?: Key;

  constructor(rect: Rect, shortcutKey?: Key) {
    super(rect);
    this.shortcutKey = shortcutKey;
  }

  /**
   * Adds a button to this slot, placed at the slot's origin.
   * This includes a button that was dragged here, which would otherwise keep its drag position.
   * @param child - The button to add.
   */
  addChild(child: Component): void {
    child.rect.x = 0;
    child.rect.y = 0;
    super.addChild(child);
  }

  get button(): Button | undefined {
    return this.children.length > 0 ? (this.children.get(0) as Button) : undefined;
  }

  /**
   * Returns whether this slot accepts a button dropped on it.
   * By default, slots accept nothing. Override this to allow drops, optionally filtering by
   * button type, for example to allow only helmets in a head slot.
   * @param _button - The button being dropped.
   * @returns True if the button may be placed in this slot.
   */
  canAccept(_button: Button): boolean {
    return false;
  }

  /**
   * Handles a button dropped on this slot, if canAccept allows it.
   * If this slot is empty, the button moves here.
   * If this slot is full, the two buttons swap, as long as the dropped button came from
   * another slot that accepts this slot's button. Otherwise the drop is rejected.
   * Override this for other behavior, such as creating a shortcut instead of moving the button.
   * @param source - The component being dropped.
   * @returns True if the drop was accepted.
   */
  onDrop(source: Component): boolean {
    if (!(source instanceof Button) || !this.canAccept(source)) {
      return false;
    }

    const from = source.parent;
    const existing = this.button;
    if (from === this) {
      // Dropped back where it started
      source.rect.x = 0;
      source.rect.y = 0;
      return true;
    }

    if (!existing) {
      this.moveChild(source);
      return true;
    }

    if (from instanceof ButtonSlot && from.canAccept(existing)) {
      this.removeChild(existing);
      this.moveChild(source);
      from.addChild(existing);
      return true;
    }

    return false;
  }

  handleInput(): boolean {
    const app = this.root?.context;
    if (!app) {
      return false;
    }

    if (this.handleChildrenInput()) {
      return true;
    }

    // const app = app;
    const mouse = app.mouse;
    const button = this.button;
    if (button) {
      if (
        (this.shortcutKey && app.keyboard.isKeyPressed(this.shortcutKey)) ||
        (this.screenRect.contains(mouse) && mouse.isClicked())
      ) {
        button.click();
        return true;
      }
    }

    return mouse.buttons.get(0).down && this.screenRect.contains(mouse);
  }

  /**
   * Returns the tooltip component for the button in this slot, if any.
   * @param gui - The GUI instance.
   * @returns The tooltip component, or undefined if no tooltip is set.
   */
  decorateTooltip(gui: GUI): Component | undefined {
    return this.button?.decorateTooltip(gui);
  }
}
