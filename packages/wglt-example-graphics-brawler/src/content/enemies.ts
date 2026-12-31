import type { EnemyType } from '../core/enemy';
import { Sprites } from './sprites';

export const EnemyTypes = {
  PUNK: { name: 'PUNK', sprite: Sprites.PUNK, hp: 10, damage: 10, points: 100 },
  FLAMER: { name: 'FLAMER', sprite: Sprites.FLAMER, hp: 10, damage: 10, points: 100 },
  SLASHER: { name: 'SLASHER', sprite: Sprites.SLASHER, hp: 20, damage: 10, points: 150 },
  SHADOW: { name: 'SHADOW', sprite: Sprites.SHADOW, hp: 30, damage: 10, points: 200 },
  AGENT: { name: 'AGENT', sprite: Sprites.AGENT, hp: 50, damage: 10, points: 300 },
  BRUTE: { name: 'BRUTE', sprite: Sprites.BRUTE, hp: 100, damage: 10, points: 500 },
} satisfies Record<string, EnemyType>;
