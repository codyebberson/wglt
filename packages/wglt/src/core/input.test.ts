import assert from 'node:assert/strict';
import test from 'node:test';
import { Input } from './input.ts';

test('A key held across frames is pressed on the first frame and clicked after release', (): void => {
  const input = new Input();
  input.setDown(true);
  input.update(0);
  assert.equal(input.isPressed(), true);
  input.update(16);
  assert.equal(input.isPressed(), false);
  assert.equal(input.down, true);

  input.setDown(false);
  input.update(32);
  assert.equal(input.isClicked(), true);
  input.update(48);
  assert.equal(input.isClicked(), false);
});

test('A tap shorter than one frame still counts as a press, then a click', (): void => {
  const input = new Input();
  // Both events arrive between two frames
  input.setDown(true);
  input.setDown(false);

  input.update(0);
  assert.equal(input.isPressed(), true);
  assert.equal(input.down, false);

  input.update(16);
  assert.equal(input.isPressed(), false);
  assert.equal(input.isClicked(), true);

  input.update(32);
  assert.equal(input.isClicked(), false);
});

test('An input that was never pressed is neither pressed nor clicked', (): void => {
  const input = new Input();
  input.update(0);
  input.update(16);
  assert.equal(input.isPressed(), false);
  assert.equal(input.isClicked(), false);
});
