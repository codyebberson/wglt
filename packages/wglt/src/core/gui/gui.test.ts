import assert from 'node:assert/strict';
import test from 'node:test';
import type { BaseApp } from '../baseapp.ts';
import { InputSet } from '../input.ts';
import type { Keyboard } from '../keyboard.ts';
import { Mouse } from '../mouse.ts';
import { Rect } from '../rect.ts';
import { Sprite } from '../sprite.ts';
import { Vec2 } from '../vec2.ts';
import { Button } from './button.ts';
import { ButtonSlot } from './buttonslot.ts';
import { Component } from './component.ts';
import { Container } from './container.ts';
import { Dialog } from './dialog.ts';
import { GUI } from './gui.ts';

/**
 * Drives a GUI with simulated mouse input, without a browser.
 * The mouse is a real Mouse with its DOM listeners skipped, so click and drag detection
 * use the same code as in the browser.
 */
class Harness {
  readonly mouse: Mouse;
  readonly gui: GUI;
  /** Set to true to simulate Escape being pressed on the next frame. */
  escape = false;
  private time = 0;

  constructor() {
    this.mouse = Object.assign(Object.create(Mouse.prototype) as Mouse, {
      buttons: new InputSet<number>(),
      prev: new Vec2(0, 0),
      start: new Vec2(0, 0),
      x: 0,
      y: 0,
      dx: 0,
      dy: 0,
      dragDistance: 0,
      wheelDeltaX: 0,
      wheelDeltaY: 0,
      lastWheelDeltaX: 0,
      lastWheelDeltaY: 0,
    });
    const keyboard = {
      isKeyPressed: (): boolean => false,
      isEscapeKeyPressed: (): boolean => this.escape,
    } as unknown as Keyboard;
    const app = {
      pixelWidth: 320,
      pixelHeight: 200,
      mouse: this.mouse,
      keyboard,
    } as unknown as BaseApp;
    this.gui = new GUI(app);
  }

  frame(): void {
    this.time += 16;
    this.mouse.update(this.time);
    this.gui.handleInput();
    this.escape = false;
  }

  press(x: number, y: number): void {
    this.mouse.x = this.mouse.start.x = this.mouse.prev.x = x;
    this.mouse.y = this.mouse.start.y = this.mouse.prev.y = y;
    this.mouse.dragDistance = 0;
    this.mouse.buttons.get(0).setDown(true);
    this.frame();
  }

  moveTo(x: number, y: number): void {
    this.mouse.x = x;
    this.mouse.y = y;
    this.frame();
  }

  release(): void {
    this.mouse.buttons.get(0).setDown(false);
    this.frame();
  }

  /** Clicks quickly: the button goes down and up between two frames. */
  tap(x: number, y: number): void {
    this.mouse.x = this.mouse.start.x = this.mouse.prev.x = x;
    this.mouse.y = this.mouse.start.y = this.mouse.prev.y = y;
    this.mouse.dragDistance = 0;
    this.mouse.buttons.get(0).setDown(true);
    this.mouse.buttons.get(0).setDown(false);
    this.frame();
    this.frame();
  }

  /** Clicks normally: the button stays down for a frame. */
  click(x: number, y: number): void {
    this.press(x, y);
    this.release();
  }

  /** Drags from one point to another in a few steps, as a user would. */
  drag(fromX: number, fromY: number, toX: number, toY: number): void {
    this.press(fromX, fromY);
    this.moveTo((fromX + toX) / 2, (fromY + toY) / 2);
    this.moveTo(toX, toY);
    this.release();
  }
}

/** A slot that accepts any button by moving it in, without fixing up its position. */
class AcceptingSlot extends ButtonSlot {
  readonly drops: Component[] = [];

  onDrop(source: Component): boolean {
    this.drops.push(source);
    if (source instanceof Button && !this.button) {
      this.moveChild(source);
      return true;
    }
    return false;
  }
}

function makeButton(): Button {
  const button = new Button(new Rect(0, 0, 24, 24), new Sprite(0, 0, 16, 16));
  button.draggable = true;
  return button;
}

test('A button dropped on a slot lands at the slot origin, not where it was dragged', (): void => {
  const h = new Harness();
  const from = new ButtonSlot(new Rect(10, 10, 24, 24));
  const to = new AcceptingSlot(new Rect(100, 10, 24, 24));
  const button = makeButton();
  from.addChild(button);
  h.gui.addChild(from);
  h.gui.addChild(to);

  // Grab the button off-center and drop it off-center
  h.drag(15, 15, 110, 20);

  assert.equal(button.parent, to);
  assert.deepEqual([button.rect.x, button.rect.y], [0, 0]);
  h.frame();
  assert.deepEqual([button.screenRect.x, button.screenRect.y], [100, 10]);
});

test('A drop on a filled slot reaches the slot, not the button inside it', (): void => {
  const h = new Harness();
  const from = new ButtonSlot(new Rect(10, 10, 24, 24));
  const to = new AcceptingSlot(new Rect(100, 10, 24, 24));
  const dragged = makeButton();
  from.addChild(dragged);
  to.addChild(makeButton());
  h.gui.addChild(from);
  h.gui.addChild(to);

  h.drag(20, 20, 110, 20);

  assert.deepEqual(to.drops, [dragged]);
  // The slot was full, so it rejected the drop and the button went back
  assert.equal(dragged.parent, from);
  assert.deepEqual([dragged.rect.x, dragged.rect.y], [0, 0]);
});

test('A drop that no component accepts returns the button to where it started', (): void => {
  const h = new Harness();
  const from = new ButtonSlot(new Rect(10, 10, 24, 24));
  const to = new ButtonSlot(new Rect(100, 10, 24, 24));
  const button = makeButton();
  from.addChild(button);
  h.gui.addChild(from);
  h.gui.addChild(to);

  h.drag(20, 20, 110, 20);

  assert.equal(button.parent, from);
  assert.deepEqual([button.rect.x, button.rect.y], [0, 0]);
});

test('A drop on empty space goes to onDropOutside', (): void => {
  const h = new Harness();
  const from = new ButtonSlot(new Rect(10, 10, 24, 24));
  const button = makeButton();
  from.addChild(button);
  h.gui.addChild(from);

  const outside: Component[] = [];
  h.gui.onDropOutside = (source): boolean => {
    outside.push(source);
    source.parent?.removeChild(source);
    return true;
  };

  h.drag(20, 20, 200, 150);

  assert.deepEqual(outside, [button]);
  assert.equal(from.button, undefined);
});

test('A drop on a component that rejects it does not go to onDropOutside', (): void => {
  const h = new Harness();
  const from = new ButtonSlot(new Rect(10, 10, 24, 24));
  const button = makeButton();
  from.addChild(button);
  h.gui.addChild(from);
  h.gui.addChild(new Container(new Rect(100, 100, 100, 50)));

  let outsideCalls = 0;
  h.gui.onDropOutside = (): boolean => {
    outsideCalls++;
    return true;
  };

  h.drag(20, 20, 150, 120);

  assert.equal(outsideCalls, 0);
  assert.equal(button.parent, from);
});

test('A button being dragged is drawn once, on top', (): void => {
  const h = new Harness();
  const from = new ButtonSlot(new Rect(10, 10, 24, 24));
  const button = makeButton();
  from.addChild(button);
  h.gui.addChild(from);

  const drawn: Component[] = [];
  h.gui.renderers.set(ButtonSlot, { render: (gui, slot): void => gui.drawChildren(slot) });
  h.gui.renderers.set(Button, { render: (_gui, b): void => void drawn.push(b) });

  h.press(20, 20);
  h.moveTo(60, 60);
  assert.equal(h.gui.dragElement, button);

  h.gui.draw();
  assert.deepEqual(drawn, [button]);
});

/** A button for a kind of item, such as a helmet or a potion. */
class ItemButton extends Button {
  readonly kind: string;

  constructor(kind: string) {
    super(new Rect(0, 0, 24, 24), new Sprite(0, 0, 16, 16));
    this.kind = kind;
    this.draggable = true;
  }
}

/** A bag slot that holds any item. */
class BagSlot extends ButtonSlot {
  canAccept(button: Button): boolean {
    return button instanceof ItemButton;
  }
}

/** An equipment slot that holds only one kind of item. */
class EquipmentSlot extends ButtonSlot {
  readonly kind: string;

  constructor(rect: Rect, kind: string) {
    super(rect);
    this.kind = kind;
  }

  canAccept(button: Button): boolean {
    return button instanceof ItemButton && button.kind === this.kind;
  }
}

test('A slot that accepts a button moves it in when empty', (): void => {
  const h = new Harness();
  const from = new BagSlot(new Rect(10, 10, 24, 24));
  const to = new BagSlot(new Rect(100, 10, 24, 24));
  const potion = new ItemButton('potion');
  from.addChild(potion);
  h.gui.addChild(from);
  h.gui.addChild(to);

  h.drag(15, 15, 110, 20);

  assert.equal(to.button, potion);
  assert.equal(from.button, undefined);
  assert.deepEqual([potion.rect.x, potion.rect.y], [0, 0]);
});

test('Dropping a button on a filled slot swaps the two buttons', (): void => {
  const h = new Harness();
  const a = new BagSlot(new Rect(10, 10, 24, 24));
  const b = new BagSlot(new Rect(100, 10, 24, 24));
  const potion = new ItemButton('potion');
  const helmet = new ItemButton('helmet');
  a.addChild(potion);
  b.addChild(helmet);
  h.gui.addChild(a);
  h.gui.addChild(b);

  h.drag(15, 15, 110, 20);

  assert.equal(a.button, helmet);
  assert.equal(b.button, potion);
  assert.deepEqual([helmet.rect.x, helmet.rect.y, potion.rect.x, potion.rect.y], [0, 0, 0, 0]);
  assert.equal(a.children.length, 1);
  assert.equal(b.children.length, 1);
});

test('A slot rejects a button that canAccept refuses', (): void => {
  const h = new Harness();
  const bag = new BagSlot(new Rect(10, 10, 24, 24));
  const head = new EquipmentSlot(new Rect(100, 10, 24, 24), 'helmet');
  const potion = new ItemButton('potion');
  bag.addChild(potion);
  h.gui.addChild(bag);
  h.gui.addChild(head);

  h.drag(15, 15, 110, 20);

  assert.equal(bag.button, potion);
  assert.equal(head.button, undefined);
});

test('A swap is rejected if the other button cannot go back to the first slot', (): void => {
  const h = new Harness();
  const head = new EquipmentSlot(new Rect(10, 10, 24, 24), 'helmet');
  const bag = new BagSlot(new Rect(100, 10, 24, 24));
  const helmet = new ItemButton('helmet');
  const potion = new ItemButton('potion');
  head.addChild(helmet);
  bag.addChild(potion);
  h.gui.addChild(head);
  h.gui.addChild(bag);

  // The bag would take the helmet, but the potion cannot go in the head slot
  h.drag(15, 15, 110, 20);

  assert.equal(head.button, helmet);
  assert.equal(bag.button, potion);
  assert.deepEqual([helmet.rect.x, helmet.rect.y], [0, 0]);
});

test('A button dropped back on its own slot returns to the slot origin', (): void => {
  const h = new Harness();
  const slot = new BagSlot(new Rect(10, 10, 24, 24));
  const potion = new ItemButton('potion');
  slot.addChild(potion);
  h.gui.addChild(slot);

  h.press(12, 12);
  h.moveTo(60, 60);
  h.moveTo(20, 20);
  h.release();

  assert.equal(slot.button, potion);
  assert.deepEqual([potion.rect.x, potion.rect.y], [0, 0]);
});

test('A container without its own renderer draws its children without an error', (t): void => {
  const h = new Harness();
  class Toolbar extends Container {}
  const toolbar = new Toolbar(new Rect(0, 0, 100, 24));
  const button = makeButton();
  toolbar.addChild(button);
  h.gui.addChild(toolbar);

  const drawn: Component[] = [];
  h.gui.renderers.set(Button, { render: (_gui, b): void => void drawn.push(b) });
  const error = t.mock.method(console, 'error', (): void => undefined);

  h.gui.draw();

  assert.deepEqual(drawn, [button]);
  assert.equal(error.mock.callCount(), 0);
});

test('A component with no renderer logs its own class name once', (t): void => {
  const h = new Harness();
  class Gauge extends Component {}
  h.gui.addChild(new Gauge(new Rect(0, 0, 10, 10)));
  h.gui.addChild(new Gauge(new Rect(20, 0, 10, 10)));
  const error = t.mock.method(console, 'error', (): void => undefined);

  h.gui.draw();

  assert.equal(error.mock.callCount(), 1);
  assert.equal(error.mock.calls[0].arguments[0], 'No renderer for component: Gauge');
});

test('A click shorter than one frame still clicks a button', (): void => {
  const h = new Harness();
  let clicks = 0;
  h.gui.addChild(
    new Button(new Rect(10, 10, 24, 24), new Sprite(0, 0, 16, 16), undefined, (): void => {
      clicks++;
    })
  );

  h.tap(20, 20);

  assert.equal(clicks, 1);
});

/** A dialog over a button, with a counter for clicks that reach the button. */
function dialogOverButton(h: Harness): { dialog: Dialog; clicks: () => number } {
  let clicks = 0;
  h.gui.addChild(
    new Button(new Rect(50, 50, 24, 24), new Sprite(0, 0, 16, 16), undefined, (): void => {
      clicks++;
    })
  );
  const dialog = new Dialog(new Rect(40, 40, 100, 60), 'Test');
  h.gui.addChild(dialog);
  return { dialog, clicks: (): number => clicks };
}

test('A dialog closes when clicking outside it or pressing Escape, by default', (): void => {
  const h = new Harness();
  const { dialog } = dialogOverButton(h);

  h.click(200, 150);
  assert.equal(dialog.visible, false);

  dialog.visible = true;
  h.escape = true;
  h.frame();
  assert.equal(dialog.visible, false);
});

test('A dialog can stay open when clicking outside it or pressing Escape', (): void => {
  const h = new Harness();
  const { dialog } = dialogOverButton(h);
  dialog.closeOnClickOutside = false;
  dialog.closeOnEscape = false;

  h.click(200, 150);
  h.escape = true;
  h.frame();

  assert.equal(dialog.visible, true);
});

test('A click on a dialog does not reach the component behind it', (): void => {
  const h = new Harness();
  const { dialog, clicks } = dialogOverButton(h);

  // The button at (50, 50) is behind the dialog
  h.click(60, 60);

  assert.equal(clicks(), 0);
  assert.equal(dialog.visible, true);
});
