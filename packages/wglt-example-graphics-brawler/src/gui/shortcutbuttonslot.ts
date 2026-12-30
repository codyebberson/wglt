import { ButtonSlot, Component } from 'wglt';
import { ItemButton } from './itembutton';
import { ItemShortcutButton } from './itemshortcutbutton';
import { TalentButton } from './talentbutton';

export class ShortcutButtonSlot extends ButtonSlot {
  onDrop(component: Component): boolean {
    console.log('CODY ondrop?', component);
    if (this.children.length > 0) {
      // Already has a button
      // TODO: Add ability to replace an existing shortcut
      console.log('CODY: Slot already has a button');
      return false;
    }

    if (component instanceof ItemShortcutButton) {
      // Move the existing shortcut
      component.rect.x = 0;
      component.rect.y = 0;
      this.moveChild(component);
      console.log('CODY: Move item shortcut');
      return true;
    }

    if (component instanceof ItemButton) {
      const itemButton = component as ItemButton;
      const containerItems = itemButton.containerItems;
      const shortcutItem = itemButton.stackItems.get(0);
      this.addChild(new ItemShortcutButton(component.rect.clone(), containerItems, shortcutItem));
      // Even though the operation was successful,
      // return false because we don't want to move the original button
      console.log('CODY: Add item shortcut');
      return false;
    }

    if (component instanceof TalentButton) {
      if (component.shortcut) {
        // Move the existing shortcut
        component.rect.x = 0;
        component.rect.y = 0;
        this.moveChild(component);
        console.log('CODY: Move existing talent shortcut');
        return true;
      }
      // Create a shortcut to the talent
      this.addChild(new TalentButton(component.rect.clone(), component.talent, true));
      console.log('CODY: Create new talent shortcut');
      return false;
    }

    if (
      component instanceof ItemShortcutButton ||
      (component instanceof TalentButton && component.shortcut)
    ) {
      // Move button
      this.moveChild(component);
      console.log('CODY: Move existing button');
      return true;
    }

    console.log("CODY: Couldn't do it?", component);
    return false;
  }
}
