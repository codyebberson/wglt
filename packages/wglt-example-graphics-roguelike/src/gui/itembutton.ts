import { ArrayList, Button, Component, GUI, Message, Rect } from 'wglt';
import { Item } from '../item';

/** A stack of items in the inventory. The badge shows the stack size. */
export class ItemButton extends Button {
  readonly containerItems: ArrayList<Item>;
  readonly stackItems: ArrayList<Item>;

  constructor(containerItems: ArrayList<Item>, initialItem: Item) {
    super(new Rect(0, 0, 24, 24), initialItem.sprite);
    this.containerItems = containerItems;
    this.stackItems = new ArrayList<Item>();
    this.stackItems.addListener({
      onAdd: (): void => this.updateBadge(),
      onRemove: (): void => this.updateBadge(),
    });
    this.stackItems.add(initialItem);
    this.draggable = true;
  }

  private updateBadge(): void {
    const count = this.stackItems.length;
    this.badge = count > 1 ? count.toString() : undefined;
  }

  click(): void {
    if (this.stackItems.length > 0) {
      const item = this.stackItems.get(0);
      const player = item.game.player;
      if (player) {
        player.use(item);
      }
    }
  }

  decorateTooltip(gui: GUI): Component | undefined {
    let tooltipMessages: Message[] | undefined;
    if (this.stackItems.length > 0) {
      tooltipMessages = this.stackItems.get(0).tooltipMessages;
    }
    return tooltipMessages ? gui.fromMessages(tooltipMessages) : undefined;
  }
}
