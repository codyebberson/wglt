import { Player } from '../core/player';
import type { Scenario } from '../core/scenario';
import { Kick } from './abilities';
import { createBarMap } from './mapgen';
import { BrawlerRewards } from './rewards';
import { Sprites } from './sprites';
import { startWave } from './waves';

/** L@st Round: fight waves of thugs in a dive bar, and pick a reward after each wave. */
export const Brawler: Scenario = {
  title: 'L@ST ROUND',
  helpLines: [
    'ARROWS, NUMPAD, OR VI KEYS: MOVE AND PUNCH',
    'SPACE: WAIT A TURN',
    'CLICK: WALK THERE',
    '1-0 OR CLICK AN ICON: USE AN ABILITY',
    'THEN ENTER OR CLICK TO CHOOSE A TARGET, ESCAPE TO CANCEL',
    'DRAG ICONS TO REARRANGE THEM',
    'CLEAR A WAVE TO PICK A REWARD',
  ],
  levelName: 'WAVE',
  rewards: BrawlerRewards,

  createMap: (game) => createBarMap(game.rng),

  createPlayer: (game) => {
    const player = new Player(game, 7, 7, Sprites.PLAYER, 100, 10);
    player.learn(Kick);
    return player;
  },

  // Every wave is in the same bar, so the map never changes
  startLevel: (game, levelIndex) => startWave(game, levelIndex),
};
