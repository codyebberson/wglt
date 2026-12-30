import { Agent } from './actors/agent';
import { Brute } from './actors/brute';
import { Flamer } from './actors/flamer';
import { Punk } from './actors/punk';
import { Shadow } from './actors/shadow';
import { Slasher } from './actors/slasher';
import type { Entity } from './entity';
import type { Game } from './game';
import { playStartWaveSong } from './music';

export function initWave(game: Game, waveIndex: number): void {
  const state = {
    x: 0,
    y: 4,
  };

  function addEntity(entity: Entity): void {
    game.entities.add(entity);
    if (state.x === 0) {
      state.x = 15;
    } else {
      state.x = 0;
      state.y += 2;
    }
  }

  const bigCount = Math.floor(waveIndex / 6);
  const littleCount = waveIndex % 6;

  const punkCount = 2 + 2 * bigCount;
  const flamerCount = (littleCount >= 1 ? 1 : 0) + 2 * bigCount;
  const slasherCount = (littleCount >= 2 ? 1 : 0) + 2 * bigCount;
  const shadowCount = (littleCount >= 3 ? 1 : 0) + 2 * bigCount;
  const agentCount = (littleCount >= 4 ? 1 : 0) + 2 * bigCount;
  const bruteCount = (littleCount >= 5 ? 1 : 0) + 2 * bigCount;

  if (punkCount) {
    for (let i = 0; i < punkCount; i++) {
      addEntity(new Punk(game, state.x, state.y));
    }
  }

  if (flamerCount) {
    for (let i = 0; i < flamerCount; i++) {
      addEntity(new Flamer(game, state.x, state.y));
    }
  }

  if (slasherCount) {
    for (let i = 0; i < slasherCount; i++) {
      addEntity(new Slasher(game, state.x, state.y));
    }
  }

  if (shadowCount) {
    for (let i = 0; i < shadowCount; i++) {
      addEntity(new Shadow(game, state.x, state.y));
    }
  }

  if (agentCount) {
    for (let i = 0; i < agentCount; i++) {
      addEntity(new Agent(game, state.x, state.y));
    }
  }

  if (bruteCount) {
    for (let i = 0; i < bruteCount; i++) {
      addEntity(new Brute(game, state.x, state.y));
    }
  }

  game.recomputeFov();
  playStartWaveSong();
}
