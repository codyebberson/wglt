import type { Key } from '../keys.ts';
import { Rect } from '../rect.ts';
import type { Button } from './button.ts';
import { ButtonSlot } from './buttonslot.ts';
import { Container } from './container.ts';

export interface ButtonSlotGridOptions<T extends ButtonSlot = ButtonSlot> {
  /** Number of slots across. */
  readonly columns: number;
  /** Number of slots down. Default is 1. */
  readonly rows?: number;
  /** Width of each slot in pixels. */
  readonly slotWidth: number;
  /** Height of each slot in pixels. */
  readonly slotHeight: number;
  /** Space between slots in pixels. Default is 2. */
  readonly spacing?: number;
  /**
   * Returns the shortcut key for the slot at an index, if any.
   * Only used when createSlot is not given.
   * For example, `getKeyForDigit(i + 1)` for a toolbar, or `getKeyForLetterByIndex` for a bag.
   */
  readonly shortcutKey?: (index: number) => Key | undefined;
  /**
   * Creates the slot at an index. Use this to fill the grid with a ButtonSlot subclass.
   * Defaults to a plain ButtonSlot with the key from shortcutKey.
   */
  readonly createSlot?: (rect: Rect, index: number) => T;
}

/**
 * A grid of button slots, such as a toolbar, a bag, or a spellbook.
 * Slots are laid out left to right, then top to bottom.
 * The grid sizes itself to fit its slots.
 *
 * @example
 * ```typescript
 * // A 10 slot toolbar with shortcut keys 1 through 0
 * const toolbar = new ButtonSlotGrid(10, 300, {
 *   columns: 10,
 *   slotWidth: 24,
 *   slotHeight: 24,
 *   shortcutKey: (i) => getKeyForDigit((i + 1) % 10),
 * });
 * toolbar.getFreeSlot()?.addChild(button);
 * gui.addChild(toolbar);
 * ```
 */
export class ButtonSlotGrid<T extends ButtonSlot = ButtonSlot> extends Container {
  /** The slots, in order. */
  readonly slots: readonly T[];

  /**
   * Creates a new ButtonSlotGrid.
   * @param x - The x position of the grid.
   * @param y - The y position of the grid.
   * @param options - The grid layout and slot options.
   */
  constructor(x: number, y: number, options: ButtonSlotGridOptions<T>) {
    const { columns, rows = 1, slotWidth, slotHeight, spacing = 2, shortcutKey } = options;
    super(
      new Rect(
        x,
        y,
        columns * slotWidth + (columns - 1) * spacing,
        rows * slotHeight + (rows - 1) * spacing
      )
    );

    const createSlot =
      options.createSlot ??
      ((rect: Rect, index: number): T => new ButtonSlot(rect, shortcutKey?.(index)) as T);

    const slots: T[] = [];
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const rect = new Rect(
          column * (slotWidth + spacing),
          row * (slotHeight + spacing),
          slotWidth,
          slotHeight
        );
        const slot = createSlot(rect, slots.length);
        slots.push(slot);
        this.addChild(slot);
      }
    }
    this.slots = slots;
  }

  /**
   * Returns the first empty slot.
   * @param fromEnd - If true, searches from the last slot backwards.
   * @returns The first empty slot, or undefined if all slots are full.
   */
  getFreeSlot(fromEnd = false): T | undefined {
    const slots = fromEnd ? [...this.slots].reverse() : this.slots;
    return slots.find((slot) => !slot.button);
  }

  /**
   * Returns the first slot whose button matches a test.
   * @param predicate - The test to apply to each button.
   * @returns The matching slot, or undefined if none match.
   */
  findSlot(predicate: (button: Button) => boolean): T | undefined {
    return this.slots.find((slot) => slot.button && predicate(slot.button));
  }

  /**
   * Returns the first button that matches a test.
   * @param predicate - The test to apply to each button.
   * @returns The matching button, or undefined if none match.
   */
  findButton(predicate: (button: Button) => boolean): Button | undefined {
    return this.findSlot(predicate)?.button;
  }
}
