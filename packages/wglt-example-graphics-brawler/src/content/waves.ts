import { type PointLike, Vec2 } from 'wglt';
import { Enemy } from '../core/enemy';
import type { Game } from '../core/game';
import { playStartWaveSong } from '../core/music';
import { Palette } from '../core/palette';
import { EnemyTypes } from './enemies';

/** Enemy types, in the order they join the waves. */
const WAVE_ORDER = [
  EnemyTypes.PUNK,
  EnemyTypes.FLAMER,
  EnemyTypes.SLASHER,
  EnemyTypes.SHADOW,
  EnemyTypes.AGENT,
  EnemyTypes.BRUTE,
];

/** Enemies never appear closer than this to the player, in tiles. */
const MIN_SPAWN_DISTANCE = 4;

/**
 * Adds a wave of enemies on free tiles around the room.
 * The first wave is two punks. Each wave adds one more enemy type, in WAVE_ORDER.
 * After all six types, the cycle repeats with two more of every type.
 */
export function startWave(game: Game, waveIndex: number): void {
  const cycle = Math.floor(waveIndex / WAVE_ORDER.length);
  const step = waveIndex % WAVE_ORDER.length;

  for (let i = 0; i < WAVE_ORDER.length; i++) {
    const firstCycleCount = i === 0 ? 2 : step >= i ? 1 : 0;
    const count = firstCycleCount + 2 * cycle;
    for (let j = 0; j < count; j++) {
      const tile = findSpawnTile(game);
      if (!tile) {
        // The room is full
        break;
      }
      game.actors.add(new Enemy(game, tile.x, tile.y, WAVE_ORDER[i]));
    }
  }

  game.log(`WAVE ${waveIndex + 1}: FIGHT!`, Palette.RED);
  playStartWaveSong();
}

/** Returns a random free tile that is not too close to the player. */
function findSpawnTile(game: Game): PointLike | undefined {
  const candidates: Vec2[] = [];
  for (let y = 0; y < game.tileMap.height; y++) {
    for (let x = 0; x < game.tileMap.width; x++) {
      const tile = new Vec2(x, y);
      if (!game.isBlocked(x, y) && game.player.distanceTo(tile) >= MIN_SPAWN_DISTANCE) {
        candidates.push(tile);
      }
    }
  }
  return candidates.length > 0 ? candidates[game.rng.nextRange(0, candidates.length)] : undefined;
}
