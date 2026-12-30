// WGLT GUI playground
//
// Shows off graphics mode GUI features, without a game around them:
// - Drag items between the backpack and equipment slots. Slots only take what fits.
// - Drag a potion onto another potion to merge the stacks.
// - Drag spells and consumables to the shortcut bar to create shortcuts.
// - Rearrange or swap shortcuts, or drag one off the bar to remove it.
// - Click anything to use it, or use the keyboard shortcuts.
// - Hover anything for a tooltip.

import {
  Button,
  ButtonSlot,
  ButtonSlotGrid,
  CgaPalette,
  DefaultGraphicsTheme,
  FONT_04B03,
  GraphicsApp,
  GUI,
  getKeyForDigit,
  Key,
  Label,
  Message,
  Rect,
  type Sprite,
} from 'wglt';
import { EquipmentSlot, Inventory, ItemButton, ItemKinds } from './items';
import { log, messageLog } from './log';
import { ItemShortcutButton, isShortcut, ShortcutSlot } from './shortcuts';
import { SpellButton, Spells } from './spells';
import { DIALOG_RECT, SLOT_RECT, Sprites } from './sprites';
import { Window } from './window';

const WIDTH = 640;
const HEIGHT = 360;

const app = GraphicsApp.init(WIDTH, HEIGHT, { defaultFont: FONT_04B03 });
const gui = new GUI(app);
gui.setTheme(
  new DefaultGraphicsTheme({
    font: FONT_04B03,
    dialogSourceRect: DIALOG_RECT,
    buttonSlotRect: SLOT_RECT,
  })
);

// Equipment window: one slot per equipment type
const equipmentWindow = new Window(new Rect(8, 60, 100, 64), 'Equipment');
const inventory = new Inventory(6, 18);
const weaponSlot = new EquipmentSlot(new Rect(10, 20, 24, 24), 'weapon');
const offhandSlot = new EquipmentSlot(new Rect(66, 20, 24, 24), 'offhand');
inventory.equipment.push(weaponSlot, offhandSlot);
equipmentWindow.addChild(weaponSlot);
equipmentWindow.addChild(offhandSlot);
equipmentWindow.addChild(new Label(new Rect(6, 48, 40, 8), 'Weapon', CgaPalette.LIGHT_GRAY));
equipmentWindow.addChild(new Label(new Rect(60, 48, 40, 8), 'Off-hand', CgaPalette.LIGHT_GRAY));
gui.addChild(equipmentWindow);

// Spellbook window: plain slots, which accept no drops, so the spells always stay put
const spellbookWindow = new Window(new Rect(116, 60, 114, 52), 'Spellbook');
const spellbook = new ButtonSlotGrid(6, 18, { columns: 4, slotWidth: 24, slotHeight: 24 });
Spells.forEach((spell, i) => {
  spellbook.slots[i].addChild(new SpellButton(spell, false));
});
spellbookWindow.addChild(spellbook);
gui.addChild(spellbookWindow);

// Backpack window
const backpackWindow = new Window(new Rect(WIDTH - 8 - 114, 60, 114, 128), 'Backpack');
backpackWindow.addChild(inventory.bag);
gui.addChild(backpackWindow);

// Shortcut bar: 10 slots with shortcut keys 1 through 0
const shortcutBar = new ButtonSlotGrid((WIDTH - 258) >> 1, HEIGHT - 32, {
  columns: 10,
  slotWidth: 24,
  slotHeight: 24,
  createSlot: (rect, i) => {
    const slot = new ShortcutSlot(rect);
    slot.shortcutKey = getKeyForDigit((i + 1) % 10);
    return slot;
  },
});
gui.addChild(shortcutBar);

// Window toggle buttons, at the bottom right
function addToggle(index: number, window: Window, sprite: Sprite, key: Key, name: string): void {
  const slot = new ButtonSlot(new Rect(WIDTH - 32 - index * 26, HEIGHT - 32, 24, 24), key);
  const button = new Button(new Rect(0, 0, 24, 24), sprite, undefined, (): void => {
    window.visible = !window.visible;
  });
  button.tooltip = gui.fromMessages([
    new Message(name, CgaPalette.YELLOW),
    new Message('Click to show or hide', CgaPalette.DARK_GRAY),
  ]);
  slot.addChild(button);
  gui.addChild(slot);
}
addToggle(0, backpackWindow, Sprites.BAG, Key.VK_I, 'Backpack (I)');
addToggle(1, spellbookWindow, Sprites.FIREBALL, Key.VK_K, 'Spellbook (K)');
addToggle(2, equipmentWindow, Sprites.HERO, Key.VK_C, 'Equipment (C)');

gui.addChild(messageLog);

// Dropping a shortcut on empty space removes it. Anything else goes back where it came from.
gui.onDropOutside = (source): boolean => {
  if (isShortcut(source)) {
    source.parent?.removeChild(source);
    log('Removed a shortcut.');
    return true;
  }
  return false;
};

// Starting state. The two potion stacks can be merged by dragging one onto the other.
inventory.add(ItemKinds.POTION, 3);
inventory.add(ItemKinds.SCROLL, 2);
inventory.add(ItemKinds.SHIELD);
inventory.bag.slots[5].addChild(new ItemButton(ItemKinds.POTION, 2, inventory));
weaponSlot.addChild(new ItemButton(ItemKinds.SWORD, 1, inventory));
shortcutBar.slots[0].setShortcut(new SpellButton(Spells[0], true));
shortcutBar.slots[1].setShortcut(new SpellButton(Spells[1], true));
shortcutBar.slots[2].setShortcut(new ItemShortcutButton(ItemKinds.POTION, inventory));

log('Welcome to the WGLT GUI playground!', CgaPalette.YELLOW);
log('Hover over anything for details.');

app.update = (): void => {
  gui.handleInput();

  app.drawString(8, 8, 'WGLT GUI playground', CgaPalette.YELLOW);
  app.drawString(
    8,
    22,
    'Drag items between the backpack and equipment. Drag potions, scrolls, and spells to the shortcut bar.',
    CgaPalette.LIGHT_GRAY
  );
  app.drawString(
    8,
    34,
    'Drag a shortcut off the bar to remove it. Click to use. Keys: 1-0, C, I, K.',
    CgaPalette.LIGHT_GRAY
  );

  gui.draw();
};
