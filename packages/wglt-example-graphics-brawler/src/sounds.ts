import { zzfx } from 'wglt';

const SFX_WALK = 'walk';
const SFX_HIT = 'punch1';
const SFX_PICKUP = 'pickup';

const audioContext = new AudioContext();

const soundGainNode = audioContext.createGain();
soundGainNode.gain.value = 0.2;
soundGainNode.connect(audioContext.destination);

const soundNames = [SFX_WALK, SFX_HIT, SFX_PICKUP];
const soundMap = new Map<string, AudioBuffer>();

export async function preloadAllSounds(): Promise<void> {
  await Promise.allSettled(soundNames.map(preloadSound));
}

async function preloadSound(name: string): Promise<void> {
  const url = `./sound/${name}.ogg`;
  const response = await fetch(url);
  const arrayBuffer = await response.arrayBuffer();
  const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
  soundMap.set(name, audioBuffer);
}

export function playSound(name: string): void {
  const audioBuffer = soundMap.get(name);
  if (!audioBuffer) {
    console.warn(`Sound not found: ${name}`);
    return;
  }
  const source = audioContext.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(soundGainNode);
  source.start(Math.random() * 0.1); // Random offset up to 100ms to avoid clipping when played in rapid succession
}

export function playWalkSound(): void {
  // playSound(SFX_WALK);
  // zzfx(...[, 0, 440, 0.001, 0.03, 0.03, 4, 0, , , , , , 1, , , , , , , -600]);
  zzfx(...[0.2, 0, 440, 0.01, 0.03, 0.03, 4, 0, , , , , , 1, , , , , , , -400]); // Random 129
}

export function playHitSound(): void {
  // playSound(SFX_HIT);
  // zzfx(...[2, 0.1, 110, 0.01, 0.05, 0.05, , , , , -55, 0.05, , 25, , , , 0.1, 0.05, , -1200]); // Hit 140
  zzfx(...[4, 0.1, 80, 0.01, 0.1, , , , -0.1, , , 0.05, , 15, , , , 0.1, 0.05, , -2e3]); // Loaded Sound 170
}

export function playPickupSound(): void {
  // playSound(SFX_PICKUP);
  zzfx(...[0.3, , 337, 0.02, 0.07, 0.11, , 3.5, , 36, , , , , , , 0.08, 0.81, 0.04]); // Pickup 161
}

export function playStartTargetingSound(): void {
  zzfx(...[0.5, 0, 440, 0.01, 0.01, 0.01, 2, , , , 220, 0.02, , , , , , 0.25, 0.01, , -1600]); // Blip 166
}

export function playCancelTargetingSound(): void {
  zzfx(...[0.5, 0, 660, 0.02, 0.02, 0.02, 2, , , , -220, 0.02, , , , , , 0.25, 0.02, , -1600]); // Blip 166
}
