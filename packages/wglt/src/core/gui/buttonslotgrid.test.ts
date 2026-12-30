import assert from 'node:assert/strict';
import test from 'node:test';
import { getKeyForDigit, Key } from '../keys.ts';
import { Rect } from '../rect.ts';
import { Sprite } from '../sprite.ts';
import { Button } from './button.ts';
import { ButtonSlot } from './buttonslot.ts';
import { ButtonSlotGrid } from './buttonslotgrid.ts';

function makeButton(): Button {
  return new Button(new Rect(0, 0, 24, 24), new Sprite(0, 0, 16, 16));
}

test('ButtonSlotGrid lays out slots left to right, then top to bottom, and sizes itself', (): void => {
  const grid = new ButtonSlotGrid(5, 7, { columns: 3, rows: 2, slotWidth: 24, slotHeight: 20 });

  assert.deepEqual(grid.rect, new Rect(5, 7, 3 * 24 + 2 * 2, 2 * 20 + 2));
  assert.equal(grid.slots.length, 6);
  assert.equal(grid.children.length, 6);
  assert.deepEqual(
    grid.slots.map((s) => [s.rect.x, s.rect.y]),
    [
      [0, 0],
      [26, 0],
      [52, 0],
      [0, 22],
      [26, 22],
      [52, 22],
    ]
  );
  assert.deepEqual(grid.slots[4].rect, new Rect(26, 22, 24, 20));
});

test('ButtonSlotGrid assigns shortcut keys and supports custom spacing', (): void => {
  const grid = new ButtonSlotGrid(0, 0, {
    columns: 3,
    slotWidth: 10,
    slotHeight: 10,
    spacing: 0,
    shortcutKey: (i) => getKeyForDigit(i + 1),
  });

  assert.deepEqual(
    grid.slots.map((s) => s.shortcutKey),
    [Key.VK_1, Key.VK_2, Key.VK_3]
  );
  assert.deepEqual(
    grid.slots.map((s) => s.rect.x),
    [0, 10, 20]
  );
  assert.equal(grid.rect.width, 30);
});

test('ButtonSlotGrid can be filled with a ButtonSlot subclass', (): void => {
  class BagSlot extends ButtonSlot {
    readonly index: number;

    constructor(rect: Rect, index: number) {
      super(rect);
      this.index = index;
    }
  }
  const grid = new ButtonSlotGrid(0, 0, {
    columns: 2,
    slotWidth: 10,
    slotHeight: 10,
    createSlot: (rect, index) => new BagSlot(rect, index),
  });

  assert.ok(grid.slots.every((s) => s instanceof BagSlot));
  assert.deepEqual(
    grid.slots.map((s) => s.index),
    [0, 1]
  );
});

test('ButtonSlotGrid finds free slots from either end, and finds buttons', (): void => {
  const grid = new ButtonSlotGrid(0, 0, { columns: 4, slotWidth: 10, slotHeight: 10 });
  const first = makeButton();
  const last = makeButton();

  assert.equal(grid.getFreeSlot(), grid.slots[0]);
  assert.equal(grid.getFreeSlot(true), grid.slots[3]);

  grid.getFreeSlot()?.addChild(first);
  grid.getFreeSlot(true)?.addChild(last);

  assert.equal(grid.getFreeSlot(), grid.slots[1]);
  assert.equal(grid.getFreeSlot(true), grid.slots[2]);
  assert.equal(
    grid.findSlot((b) => b === last),
    grid.slots[3]
  );
  assert.equal(
    grid.findButton((b) => b === first),
    first
  );
  assert.equal(
    grid.findButton(() => false),
    undefined
  );

  grid.getFreeSlot()?.addChild(makeButton());
  grid.getFreeSlot()?.addChild(makeButton());
  assert.equal(grid.getFreeSlot(), undefined);
  assert.equal(grid.getFreeSlot(true), undefined);
});
