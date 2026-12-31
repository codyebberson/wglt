# WGLT Brawler

**L@st Round** is a turn-based, single-screen brawler set in a dive bar. You fight waves of
enemies on a grid. Punch by walking into them, and use abilities from the shortcut bar.
After each wave, pick one of three rewards: a new ability, an upgrade, or a stat boost.

This is a playable prototype. The [design notes](#design-notes) below describe the full
game it was heading toward, and only part of that is built.

## Controls

| Input                                  | Action                         |
| -------------------------------------- | ------------------------------ |
| Arrow keys, numpad, or `HJKLYUBN`      | Move, or punch an enemy        |
| Space, `.`, or numpad 5                | Wait a turn                    |
| Click a tile                           | Walk there                     |
| `1` to `0`, or click an icon           | Use an ability                 |
| Enter or click, while targeting        | Choose the target              |
| Escape, while targeting                | Cancel                         |
| Drag an icon                           | Move it to another slot        |
| `1` to `3`, or click a card            | Pick a reward                  |

## Core and content

The code is split in two, so that the same core can run a different game:

- **`src/core/`** runs any single-screen, turn-based game of this kind: turns and action
  points, abilities, the level and reward loop, the GUI, animations, and sounds.
- **`src/content/`** is this game: the bar map, the enemies, the waves, the abilities,
  the rewards, and the sprites.

`src/content/brawler.ts` ties the content together as a `Scenario`, and `src/main.ts`
passes it to the core's `App`. To make a different game, write a new `Scenario`.

### Abilities are data

An ability is a plain object: what it targets, which foes it hits around the target, how
the caster gets there, and a list of effects. For example:

```typescript
export const Molotov: Ability = {
  id: 'molotov',
  name: 'MOLOTOV',
  icon: smallIcon('THROW'),
  description: 'THROW A FLAMING BOTTLE',
  targeting: 'tile', // self, enemy, tile, or freeTile
  range: 8,
  area: { shape: 'radius', radius: 2 }, // target, radius, or adjacent
  delivery: 'projectile', // instant, melee, projectile, dashBehind, charge, or leap
  effects: [damage(12)],
  cooldown: 12,
};
```

Tooltips and reward cards are built from the same data, so they always match what the
ability does. New effects go in `src/core/effects.ts`.

### Rewards

After each level, the core offers a few rewards from the scenario's pool, picked at random
by weight. Rewards that aren't repeatable are offered only until they're taken, and
`isAvailable` hides rewards that don't apply yet, such as an upgrade for an ability the
player doesn't have. `abilityReward` and `upgradeReward` build the common kinds.

## What it shows

- `GraphicsApp` with `AppState` screens: the title screen, the game, and game over
- A `TileMap` built from a sprite sheet, drawn by `TileMapRenderer`
- Turn order with action points, and animations that block input while they play
- Click-to-walk with `computePath`
- A shortcut bar made with `ButtonSlotGrid`. Its slots use `canAccept` to take only
  talent buttons, so dragging moves and swaps them
- A modal `Dialog` subclass for the reward cards, drawn with `drawAutoRect`
- Tooltips built with `GUI.fromMessages`, a cooldown overlay on the buttons, and a `MessageLog`
- `ArrayList` listeners that add new abilities to the shortcut bar
- Sound effects and music made with ZzFX (`zzfx`, `zzfxM`, and `zzfxP`)

### Code map

| File                         | Contents                                                     |
| ---------------------------- | ------------------------------------------------------------ |
| `src/core/app.ts`            | App setup, GUI theme, screen switching, and the HUD          |
| `src/core/scenario.ts`       | The interface between the core and a game's content          |
| `src/core/game.ts`           | Turns, input, targeting, levels, rewards, and drawing        |
| `src/core/actor.ts`          | Movement, attacks, and damage for the player and enemies     |
| `src/core/ability.ts`        | The ability format, tooltips, and casting                    |
| `src/core/effects.ts`        | Effects such as damage and confusion                         |
| `src/core/rewards.ts`        | The reward format, and choosing rewards from a pool          |
| `src/core/ai/`               | Enemy behavior: chase and attack, or stumble while confused  |
| `src/core/animations/`       | Slides, bumps, floating numbers, projectiles, and bursts     |
| `src/core/gui/`              | The shortcut bar, reward dialog, and side panels             |
| `src/content/brawler.ts`     | The scenario: title, help, starting kit, and levels          |
| `src/content/abilities.ts`   | Kick, Molotov, Shadow Strike, Roundhouse, Heroic Leap, and more |
| `src/content/rewards.ts`     | The reward pool                                              |
| `src/content/enemies.ts`     | The enemy table                                              |
| `src/content/waves.ts`       | Which enemies each wave brings, and where they appear        |
| `src/content/mapgen.ts`      | The bar room layout                                          |

## Design notes

These are the original design notes for the full game. The prototype has the grid, the
turns, waves, rewards after each wave, simple stat boosts, and six abilities plus one upgrade. Character
stats, environment effects, knockback, most abilities, and the special enemy behaviors
are not built yet.

- **Genre:** Single-screen tactical roguelike / beat 'em up
- **Setting:** A seedy, retro-pixel dive bar
- **Core hook:** Tactical "grid-brawling", where positioning and environmental
  interaction matter more than raw stats

### Core mechanics

- **Grid and turn-based:** Everything moves on a discrete grid. The player moves or acts,
  then all enemies act.
- **Single screen:** No scrolling. The entire battlefield (the bar) is visible at all times.
- **No fog of war:** Perfect information, in the style of Rift Wizard. Enemy intents
  (attacks and movement) should be telegraphed visually.
- **Permadeath:** One life. Lose it, and the run ends.

### Environment

- **Walls:** The edges of the screen. Enemies kicked into walls take +1 collision damage.
- **Pool tables:** Impassable obstacles. They block line of sight for ranged enemies.
- **Bar stools:** Destructible obstacles. They can be kicked into enemies, or broken to
  clear a path.
- **Broken glass:** Hazard tiles that deal 1 damage to anyone entering them.

### Waves

- There are no levels, floors, or changing environments. All gameplay happens in the bar.
- Enemies come in waves, like Galaga.
- Early waves have a few easy enemies. Later waves have more, harder enemies, including
  mixes of enemy types that complement each other.
- At the end of each wave, the player can upgrade stats, skills, or abilities, as in
  Hoplite, Hades, or Vampire Survivors.

### Character stats

- **Strength (STR):** Hit harder, jump farther, throw bigger.
- **Agility (AGI):** Move faster, evade attacks, be more nimble.
- **Constitution (CON):** More base health and more defense.

### Abilities

The sprite sheet has an icon for each of these.

| Level | Name         | Description                                                    | Cooldown |
| ----- | ------------ | -------------------------------------------------------------- | -------- |
| 1     | Punch        | A normal punch (damage = 1 + STR)                              | 0        |
| 1     | Jump         | Leap to a nearby destination (range = 2 + STR + AGI)           | 3        |
| 1     | Kick         | A strong kick (damage = 3 + STR, stun duration = 1 + AGI)      | 3        |
| 2     | Charge       | Rush at an enemy and stun it (damage = 3 + STR, range = 2 + AGI) | 3      |
| 2     | Rage         | Double damage for the next 5 + STR turns                       | 3        |
| 2     | Grit         | Suppress pain and damage (duration = 3 + CON)                  | 3        |
| 3     | Throw enemy  | Throw one enemy into another (damage = 3 + STR, range = 3 + AGI) | 3      |
| 3     | Touch        | One-inch punch that sends the enemy flying (damage = 3 + STR, knockback = 3 + AGI) | 3 |
| 3     | Fury         | Power punch a cone of enemies (damage = 4 + STR)               | 3        |
| 4     | Reflect      | Reflect all incoming damage (duration = 1 + CON)               | 3        |
| 4     | Heroic Leap  | Leap and stun (damage = 5 + STR, range = 4 + AGI)              | 3        |
| 5     | Roundhouse   | Attack all 8 adjacent tiles (damage = 2 + STR)                 | 3        |
| 5     | Shadowstrike | Teleport behind an enemy and strike (damage = 2 + STR, range = 4 + AGI) | 3 |

### Enemies

| Tier | Name    | HP  | Behavior                                                    |
| ---- | ------- | --- | ----------------------------------------------------------- |
| 1    | Punk    | 2   | Moves toward the player; basic melee (1 damage)             |
| 2    | Flamer  | 4   | Throws Molotov cocktails, perhaps telegraphed               |
| 2    | Slasher | 4   | Melee attacks with a knife; throws the knife on a cooldown  |
| 3    | Brute   | 20  | Hits hard, and every hit has big knockback                  |
| 3    | Shadow  | 8   | Uses Shadowstrike on a cooldown                             |
| 3    | Agent   | 12  | Swarm AI that coordinates with other agents; hard all round |

Other enemy ideas:

| Name          | HP  | Behavior                                                        |
| ------------- | --- | --------------------------------------------------------------- |
| Rock-Chucker  | 2   | Ranged; throws at the player's _previous_ position (telegraphed) |
| Knife-Thrower | 3   | Attacks in a straight line instantly, given line of sight       |
| Bouncer       | 6   | Heavy melee; his attacks knock the player back 1 tile           |
| Molotov       | 2   | Throws fire that burns on 1 to 4 tiles for 3 turns              |

### Upgrades

After clearing a wave, the player chooses one of three semi-random rewards.

Stat boosts:

- **Stout beer (health):** +2 max HP, and heal to full.
- **Hard liquor (damage):** +1 base punch damage.
- **Energy drink (agility):** More knockback distance, or a free dash every 5 turns.
- **Leather jacket (defense):** Reduce all incoming damage by 1 (minimum 1).

Techniques:

- **Roundhouse:** Attack all 8 adjacent tiles (long cooldown).
- **Shadowstrike:** Teleport behind an enemy and strike.
- **Suplex:** Grab an adjacent enemy and slam them behind you.
- **Heroic leap:** Jump over obstacles and enemies to a target tile.
