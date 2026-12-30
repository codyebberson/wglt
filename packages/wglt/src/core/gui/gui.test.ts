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
import type { Component } from './component.ts';
import { Container } from './container.ts';
import { GUI } from './gui.ts';

/**
 * Drives a GUI with simulated mouse input, without a browser.
 * The mouse is a real Mouse with its DOM listeners skipped, so click and drag detection
 * use the same code as in the browser.
 */
class Harness {
  readonly mouse: Mouse;
  readonly gui: GUI;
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
      isEscapeKeyPressed: (): boolean => false,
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
