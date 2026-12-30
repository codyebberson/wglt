import { Button, ButtonSlot } from 'wglt';
import { ItemButton } from './itembutton';

/** An inventory slot. Items move between slots, and swap when a slot is full. */
export class ItemContainerButtonSlot extends ButtonSlot {
  canAccept(button: Button): boolean {
    return button instanceof ItemButton;
  }
}
