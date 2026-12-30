import { CgaPalette, type Color, MessageLog, Rect } from 'wglt';

/** Describes each action in the playground, so you can see what the GUI did. */
export const messageLog = new MessageLog(new Rect(8, 236, 220, 84), 8);

export function log(text: string, color: Color = CgaPalette.LIGHT_GRAY): void {
  messageLog.addMessage(text, color);
}
