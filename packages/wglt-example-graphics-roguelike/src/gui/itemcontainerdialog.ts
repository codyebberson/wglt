import { ArrayList, ButtonSlotGrid, Dialog, getKeyForLetterByIndex, Message, Rect } from 'wglt';
import { Item } from '../item';
import { ItemButton } from './itembutton';
import { ItemContainerButtonSlot } from './itemcontainerbuttonslot';

/**
 * A dialog that shows a list of items, such as the player's inventory.
 * It listens to the list, so it stays up to date as items are picked up and used.
 */
export class ItemContainerDialog extends Dialog {
  readonly messages: Message[];
  readonly items: ArrayList<Item>;
  readonly grid: ButtonSlotGrid<ItemContainerButtonSlot>;

  constructor(rect: Rect, messages: Message[], capacity: number, items: ArrayList<Item>) {
    super(rect);
    this.messages = messages;
    this.items = items;

    const columns = 4;
    this.grid = new ButtonSlotGrid(4, 4, {
      columns,
      rows: Math.ceil(capacity / columns),
      slotWidth: 24,
      slotHeight: 24,
      createSlot: (slotRect, i) => new ItemContainerButtonSlot(slotRect, getKeyForLetterByIndex(i)),
    });
    this.addChild(this.grid);

    items.addListener({
      onAdd: (_, item): void => this.addItem(item),
      onRemove: (_, item): void => this.removeItem(item),
    });
  }

  private addItem(item: Item): void {
    const stack = this.findStack((b) => item.isStackable(b.stackItems.get(0)));
    if (stack) {
      stack.stackItems.add(item);
      return;
    }
    this.grid.getFreeSlot()?.addChild(new ItemButton(this.items, item));
  }

  private removeItem(item: Item): void {
    const stack = this.findStack((b) => b.stackItems.contains(item));
    if (stack) {
      stack.stackItems.remove(item);
      if (stack.stackItems.length === 0) {
        stack.parent?.removeChild(stack);
      }
    }
  }

  private findStack(test: (button: ItemButton) => boolean): ItemButton | undefined {
    return this.grid.findButton(
      (b) => b instanceof ItemButton && b.stackItems.length > 0 && test(b)
    ) as ItemButton | undefined;
  }
}
