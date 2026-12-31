import type { TileMap } from 'wglt';
import type { Game } from './game';
import type { Player } from './player';
import type { Reward } from './rewards';

/**
 * Everything that makes a game this game: its map, player, levels, and rewards.
 * The core runs turns, abilities, the GUI, and the level and reward loop.
 * To make a different game, write a new Scenario and pass it to App.
 */
export interface Scenario {
  readonly title: string;
  /** Lines of help text for the title screen. */
  readonly helpLines: readonly string[];
  /** What a level is called in the HUD, such as "WAVE" or "FLOOR". */
  readonly levelName: string;
  /** The reward pool. After each level the player picks one of a few, drawn from here. */
  readonly rewards: readonly Reward[];

  /** Creates the first map. To change maps between levels, call game.setMap in startLevel. */
  createMap(game: Game): TileMap;

  /** Creates the player, with starting stats and abilities. */
  createPlayer(game: Game): Player;

  /** Starts a level, counting from 0: adds enemies, and changes the map if needed. */
  startLevel(game: Game, levelIndex: number): void;
}
