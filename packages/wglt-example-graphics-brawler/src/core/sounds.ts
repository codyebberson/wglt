import { zzfx } from 'wglt';

// Sound effects are generated with ZzFX: https://killedbyapixel.github.io/ZzFX/

export function playWalkSound(): void {
  zzfx(...[0.2, 0, 440, 0.01, 0.03, 0.03, 4, 0, , , , , , 1, , , , , , , -400]);
}

export function playHitSound(): void {
  zzfx(...[4, 0.1, 80, 0.01, 0.1, , , , -0.1, , , 0.05, , 15, , , , 0.1, 0.05, , -2e3]);
}

export function playStartTargetingSound(): void {
  zzfx(...[0.5, 0, 440, 0.01, 0.01, 0.01, 2, , , , 220, 0.02, , , , , , 0.25, 0.01, , -1600]);
}

export function playCancelTargetingSound(): void {
  zzfx(...[0.5, 0, 660, 0.02, 0.02, 0.02, 2, , , , -220, 0.02, , , , , , 0.25, 0.02, , -1600]);
}

export function playRewardSound(): void {
  zzfx(...[0.3, , 337, 0.02, 0.07, 0.11, , 3.5, , 36, , , , , , , 0.08, 0.81, 0.04]);
}
