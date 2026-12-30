import {
  Button,
  ButtonSlot,
  ButtonSlotGrid,
  CgaPalette,
  type Color,
  type Component,
  type GUI,
  Message,
  Rect,
  type Sprite,
} from 'wglt';
import { log } from './log';
import { Sprites } from './sprites';

export type EquipmentType = 'weapon' | 'offhand';

export interface ItemKind {
  readonly name: string;
  readonly sprite: Sprite;
  readonly color: Color;
  readonly description: string;
  /** Consumable items stack, can be used, and can go on the shortcut bar. */
  readonly consumable?: boolean;
  /** Equipment can only go in the matching equipment slot. */
  readonly equipment?: EquipmentType;
  readonly useMessage?: string;
}

export const ItemKinds = {
  POTION: {
    name: 'Health Potion',
    sprite: Sprites.POTION,
    color: CgaPalette.LIGHT_RED,
    description: 'Restores 10 health',
    consumable: true,
    useMessage: 'You drink a health potion. You feel better.',
  },
  SCROLL: {
    name: 'Scroll of Mapping',
    sprite: Sprites.SCROLL,
    color: CgaPalette.LIGHT_CYAN,
    description: 'Reveals the dungeon',
    consumable: true,
    useMessage: 'You read the scroll. The map is revealed!',
  },
  SWORD: {
    name: 'Iron Sword',
    sprite: Sprites.SWORD,
    color: CgaPalette.WHITE,
    description: 'Weapon, 3-7 damage',
    equipment: 'weapon',
  },
  SHIELD: {
    name: 'Kite Shield',
    sprite: Sprites.SHIELD,
    color: CgaPalette.LIGHT_BLUE,
    description: 'Off-hand, +4 armor',
    equipment: 'offhand',
  },
} satisfies Record<string, ItemKind>;

/** A stack of one kind of item, in the backpack or an equipment slot. */
export class ItemButton extends Button {
  readonly kind: ItemKind;
  readonly inventory: Inventory;
  count = 0;

  constructor(kind: ItemKind, count: number, inventory: Inventory) {
    super(new Rect(0, 0, 24, 24), kind.sprite);
    this.kind = kind;
    this.inventory = inventory;
    this.draggable = true;
    this.setCount(count);
  }

  setCount(count: number): void {
    this.count = count;
    // Show the stack size on the button
    this.badge = count > 1 ? count.toString() : undefined;
  }

  click(): void {
    if (this.kind.consumable) {
      this.useOne();
    } else if (this.kind.equipment) {
      this.inventory.equipOrUnequip(this);
    }
  }

  useOne(): void {
    log(this.kind.useMessage ?? `You use the ${this.kind.name}.`, this.kind.color);
    this.setCount(this.count - 1);
    if (this.count <= 0) {
      this.parent?.removeChild(this);
    }
  }

  decorateTooltip(gui: GUI): Component | undefined {
    const messages = [
      new Message(this.kind.name, this.kind.color),
      new Message(this.kind.description, CgaPalette.WHITE),
    ];
    if (this.kind.consumable) {
      messages.push(new Message('Click to use, or drag to the shortcut bar', CgaPalette.DARK_GRAY));
    } else {
      messages.push(new Message('Click or drag to equip', CgaPalette.DARK_GRAY));
    }
    return gui.fromMessages(messages);
  }
}

/** A backpack slot. It holds any item, and merges stacks of the same consumable. */
export class BagSlot extends ButtonSlot {
  canAccept(button: Button): boolean {
    return button instanceof ItemButton;
  }

  onDrop(source: Component): boolean {
    const existing = this.button;
    if (
      source instanceof ItemButton &&
      existing instanceof ItemButton &&
      existing !== source &&
      existing.kind === source.kind &&
      source.kind.consumable
    ) {
      existing.setCount(existing.count + source.count);
      source.parent?.removeChild(source);
      log(`Stacked ${existing.count} ${source.kind.name}s.`);
      return true;
    }
    // Otherwise ButtonSlot moves the item here, or swaps it with this slot's item
    return super.onDrop(source);
  }
}

/** An equipment slot. It only holds items of one equipment type. */
export class EquipmentSlot extends ButtonSlot {
  readonly type: EquipmentType;

  constructor(rect: Rect, type: EquipmentType) {
    super(rect);
    this.type = type;
  }

  canAccept(button: Button): boolean {
    return button instanceof ItemButton && button.kind.equipment === this.type;
  }

  onDrop(source: Component): boolean {
    if (source instanceof ItemButton && !this.canAccept(source)) {
      log(`The ${source.kind.name} does not go in that slot.`, CgaPalette.LIGHT_RED);
      return false;
    }
    const accepted = super.onDrop(source);
    if (accepted && source instanceof ItemButton && source.parent === this) {
      log(`You equip the ${source.kind.name}.`, source.kind.color);
    }
    return accepted;
  }
}

/** The backpack grid and the equipment slots. */
export class Inventory {
  readonly bag: ButtonSlotGrid<BagSlot>;
  readonly equipment: EquipmentSlot[] = [];

  constructor(x: number, y: number) {
    this.bag = new ButtonSlotGrid(x, y, {
      columns: 4,
      rows: 4,
      slotWidth: 24,
      slotHeight: 24,
      createSlot: (rect) => new BagSlot(rect),
    });
  }

  /** Adds items to the backpack, stacking consumables. */
  add(kind: ItemKind, count = 1): void {
    const stack = kind.consumable ? this.findStack(kind) : undefined;
    if (stack) {
      stack.setCount(stack.count + count);
      return;
    }
    const slot = this.bag.getFreeSlot();
    if (slot) {
      slot.addChild(new ItemButton(kind, count, this));
    } else {
      log('Your backpack is full!', CgaPalette.LIGHT_RED);
    }
  }

  /** Returns the first stack of a kind of item in the backpack. */
  findStack(kind: ItemKind): ItemButton | undefined {
    return this.bag.findButton((b) => b instanceof ItemButton && b.kind === kind) as
      | ItemButton
      | undefined;
  }

  /** Returns the number of items of a kind in the backpack. */
  count(kind: ItemKind): number {
    let total = 0;
    for (const slot of this.bag.slots) {
      const button = slot.button;
      if (button instanceof ItemButton && button.kind === kind) {
        total += button.count;
      }
    }
    return total;
  }

  /**
   * Equips an item from the backpack, or moves an equipped item back to the backpack.
   * This reuses the slots' drop rules, so clicking behaves the same as dragging.
   */
  equipOrUnequip(button: ItemButton): void {
    if (button.parent instanceof EquipmentSlot) {
      const free = this.bag.getFreeSlot();
      if (free?.onDrop(button)) {
        log(`You put the ${button.kind.name} in your backpack.`);
      } else {
        log('Your backpack is full!', CgaPalette.LIGHT_RED);
      }
      return;
    }
    const slot = this.equipment.find((s) => s.canAccept(button));
    slot?.onDrop(button);
  }
}
