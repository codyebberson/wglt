import type { Actor } from './actor';
import { ConfusedAI } from './ai/confused';
import { Palette } from './palette';

/** Something an ability does to each actor it hits. */
export interface Effect {
  /** Short text for tooltips and reward cards, such as "10 DAMAGE". */
  readonly text: string;
  apply(caster: Actor, target: Actor): void;
}

export function damage(amount: number): Effect {
  return {
    text: `${amount} DAMAGE`,
    apply: (caster, target): void => {
      const dealt = target.takeDamage(amount);
      caster.game.log(`${target.name} takes ${dealt}.`, Palette.GRAY);
    },
  };
}

/** Makes the target stumble in random directions for a number of turns. */
export function confuse(turns: number): Effect {
  return {
    text: `CONFUSES FOR ${turns} TURNS`,
    apply: (_caster, target): void => {
      // Only AI-controlled actors can be confused
      if (target.ai) {
        target.ai = new ConfusedAI(target, turns);
        target.addFloatingText('?', Palette.YELLOW);
      }
    },
  };
}
