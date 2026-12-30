import { ArrayList, Button, Component, GraphicsApp, GUI, Rect } from 'wglt';
import { Item } from '../item';

/** A shortcut to a kind of item. It uses the first matching item in the inventory. */
export class ItemShortcutButton extends Button {
  readonly containerItems: ArrayList<Item>;
  readonly shortcutItem: Item;

  constructor(containerItems: ArrayList<Item>, shortcutItem: Item) {
    super(new Rect(0, 0, 24, 24), shortcutItem.sprite);
    this.containerItems = containerItems;
    this.shortcutItem = shortcutItem;
    this.draggable = true;
  }

  click(): void {
    const item = this.getItem();
    if (item) {
      const player = item.game.player;
      if (player) {
        player.use(item);
      }
    }
  }

  getItem(): Item | undefined {
    for (let i = 0; i < this.containerItems.length; i++) {
      const item = this.containerItems.get(i);
      if (this.shortcutItem.isStackable(item)) {
        return item;
      }
    }
    return undefined;
  }

  countItems(): number {
    let count = 0;
    for (let i = 0; i < this.containerItems.length; i++) {
      if (this.shortcutItem.isStackable(this.containerItems.get(i))) {
        count++;
      }
    }
    return count;
  }

  decorateTooltip(gui: GUI): Component | undefined {
    if (!this.tooltip) {
      this.tooltip = this.shortcutItem.tooltipMessages
        ? gui.fromMessages(this.shortcutItem.tooltipMessages)
        : undefined;
    }
    return this.tooltip;
  }

  /** Shows how many of the item are left, even when that is zero. */
  render(gui: GUI<GraphicsApp>): void {
    this.badge = this.countItems().toString();
    gui.drawComponent(this, Button);
  }
}
