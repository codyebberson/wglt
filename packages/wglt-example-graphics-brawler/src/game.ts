import {
  AppState,
  ArrayList,
  type Color,
  computePath,
  Message,
  MessageLog,
  type PointLike,
  Rect,
  RNG,
  type TileMap,
  type TileMapCell,
  TileMapRenderer,
  Vec2,
} from 'wglt';
import { Kick } from './abilities/kick';
import { Molotov } from './abilities/molotov';
import { ShadowStrike } from './abilities/shadowstrike';
import { TargetType } from './ability';
import type { Actor } from './actor';
import { Enemy } from './actors/enemy';
import { Player } from './actors/player';
import type { Animation } from './animations/animation';
import type { App } from './app';
import {
  CENTER_X,
  CENTER_Y,
  HEIGHT,
  MAP_HEIGHT,
  MAP_WIDTH,
  MAX_ACTORS,
  TILE_SIZE,
  WIDTH,
} from './constants';
import { drawShadowedCenteredString, fillRect } from './draw';
import { createMap } from './mapgen';
import { Palette } from './palette';
import { playCancelTargetingSound, playStartTargetingSound } from './sounds';
import { Talent } from './talent';
import { startWave } from './waves';

const PLAYER_START = new Vec2(7, 7);

/** Milliseconds before the game over screen accepts input. */
const GAME_OVER_DELAY = 2000;

export class Game extends AppState<App> {
  readonly viewport: Rect;
  readonly rng: RNG;
  readonly tileMap: TileMap;
  readonly tileMapRenderer: TileMapRenderer;
  /** The player and enemies. The player is always first. */
  readonly actors: ArrayList<Actor>;
  readonly player: Player;
  readonly animations: Animation[];
  readonly messageLog: MessageLog;
  /** The tile the player is pointing at, with the mouse or the keyboard while targeting. */
  readonly cursor: Vec2;
  private readonly sortIndices: Uint32Array;
  waveIndex: number;
  score: number;
  gameOverTime?: number;
  /** True while a blocking animation plays. The player cannot act until it finishes. */
  blocked: boolean;
  private turnIndex: number;
  private targetTalent?: Talent;
  private path?: TileMapCell[];
  private pathIndex: number;

  constructor(app: App) {
    super(app);
    // Center the map on the screen
    this.viewport = new Rect(
      -(WIDTH - MAP_WIDTH * TILE_SIZE) / 2,
      -(HEIGHT - MAP_HEIGHT * TILE_SIZE) / 2,
      WIDTH,
      HEIGHT
    );
    this.rng = new RNG();
    this.tileMap = createMap(this.rng);
    this.tileMapRenderer = new TileMapRenderer(app, this.tileMap);
    this.actors = new ArrayList<Actor>();
    this.animations = [];
    this.messageLog = new MessageLog(new Rect(1, HEIGHT - 50, 100, 50));
    this.cursor = new Vec2(-1, -1);
    this.sortIndices = new Uint32Array(MAX_ACTORS);
    this.waveIndex = 0;
    this.score = 0;
    this.blocked = false;
    this.turnIndex = 0;
    this.pathIndex = 0;

    this.player = new Player(this, PLAYER_START.x, PLAYER_START.y);
    this.actors.add(this.player);
    for (const ability of [Kick, Molotov, ShadowStrike]) {
      this.player.talents.add(new Talent(this.player, ability));
    }

    startWave(this, this.waveIndex);
  }

  get tileSize(): Rect {
    return this.tileMap.tileSize;
  }

  log(message: string | Message, color?: Color): void {
    this.messageLog.addMessage(message, color);
  }

  addAnimation(animation: Animation): Animation {
    this.animations.push(animation);
    return animation;
  }

  /** Returns whether the player can act now: it is their turn, and nothing is animating. */
  isPlayerTurn(): boolean {
    return (
      this.player.hp > 0 &&
      this.actors.get(this.turnIndex) === this.player &&
      this.player.ap > 0 &&
      !this.blocked
    );
  }

  update(): void {
    if (!this.app.gui.handleInput()) {
      this.updateAnimations();
      if (this.player.hp > 0) {
        this.updateActors();
        if (this.getEnemies().length === 0) {
          this.waveIndex++;
          startWave(this, this.waveIndex);
        }
      }
    }

    this.drawTileMap();
    this.drawActors();
    this.drawTargeting();
    this.drawAnimations();
    this.app.gui.draw();

    if (this.gameOverTime) {
      this.updateGameOver(this.gameOverTime);
    }
  }

  private updateAnimations(): void {
    this.blocked = false;
    for (const animation of this.animations) {
      animation.update();
      if (animation.blocking) {
        this.blocked = true;
      }
    }

    // Remove completed animations
    for (let i = this.animations.length - 1; i >= 0; i--) {
      const animation = this.animations[i];
      if (animation.isDone()) {
        this.animations.splice(i, 1);
        animation.callback?.();
      }
    }
  }

  /** Runs turns in order until it is the player's turn. */
  private updateActors(): void {
    // Each actor gets at most two chances per frame, to avoid an infinite loop
    for (let turnCount = 0; turnCount <= this.actors.length * 2; turnCount++) {
      if (this.player.hp <= 0) {
        break;
      }
      if (this.turnIndex >= this.actors.length) {
        // The actors list changed. Restart at the first actor.
        this.turnIndex = 0;
      }

      const actor = this.actors.get(this.turnIndex);
      if (actor.ap > 0) {
        if (actor === this.player) {
          if (!this.blocked) {
            this.handlePlayerInput();
          }
          if (this.player.ap > 0) {
            // Wait for the player
            break;
          }
        } else {
          actor.ai?.doAi();
          actor.ap = 0;
        }
      }

      if (actor.ap <= 0) {
        this.nextTurn();
      }
    }
  }

  private nextTurn(): void {
    this.turnIndex = (this.turnIndex + 1) % this.actors.length;
    this.actors.get(this.turnIndex).startTurn();
  }

  private handlePlayerInput(): void {
    const mouse = this.app.mouse;
    const keyboard = this.app.keyboard;
    if (mouse.buttons.get(0).down || mouse.dx !== 0 || mouse.dy !== 0) {
      this.cursor.x = Math.floor((this.viewport.x + mouse.x) / TILE_SIZE);
      this.cursor.y = Math.floor((this.viewport.y + mouse.y) / TILE_SIZE);
    }

    const moveKey = keyboard.getMovementKey();

    if (this.targetTalent) {
      if (keyboard.isEnterKeyPressed() || mouse.isClicked()) {
        this.endTargeting(this.targetTalent);
      } else if (keyboard.isEscapeKeyPressed()) {
        this.cancelTargeting();
        playCancelTargetingSound();
      } else if (moveKey) {
        this.cursor.x = Math.max(0, Math.min(MAP_WIDTH - 1, this.cursor.x + moveKey.x));
        this.cursor.y = Math.max(0, Math.min(MAP_HEIGHT - 1, this.cursor.y + moveKey.y));
      }
      return;
    }

    if (mouse.isClicked()) {
      this.startAutoWalk(this.cursor);
    }

    if (this.path) {
      this.continueAutoWalk(this.path);
      return;
    }

    if (moveKey) {
      this.tryMoveOrAttack(moveKey.x, moveKey.y);
    }
  }

  /**
   * Moves the player, or attacks an enemy in the way.
   * Moving by 0, 0 waits a turn.
   * @returns True if the player moved, attacked, or waited.
   */
  private tryMoveOrAttack(dx: number, dy: number): boolean {
    const player = this.player;
    if (dx === 0 && dy === 0) {
      player.ap = 0;
      return true;
    }

    const enemy = this.getEnemyAt(player.x + dx, player.y + dy);
    if (enemy) {
      if (this.path && this.pathIndex > 1) {
        // Walked into an enemy partway along a path: stop, and let the player decide
        this.stopAutoWalk();
        return false;
      }
      player.attack(enemy);
      return true;
    }

    return player.move(dx, dy);
  }

  private startAutoWalk(target: PointLike): void {
    if (target.x === this.player.x && target.y === this.player.y) {
      // Clicked on the player: wait a turn
      this.player.ap = 0;
      return;
    }
    const cell = this.tileMap.getCell(target.x, target.y);
    if (cell) {
      this.path = computePath(this.tileMap, this.player, cell, 100);
      this.pathIndex = 0;
    }
  }

  private continueAutoWalk(path: TileMapCell[]): void {
    const player = this.player;
    while (
      this.pathIndex < path.length &&
      path[this.pathIndex].x === player.x &&
      path[this.pathIndex].y === player.y
    ) {
      this.pathIndex++;
    }

    const nextStep = path[this.pathIndex];
    if (!nextStep || !this.tryMoveOrAttack(nextStep.x - player.x, nextStep.y - player.y)) {
      this.stopAutoWalk();
    }
  }

  private stopAutoWalk(): void {
    this.path = undefined;
  }

  startTargeting(talent: Talent): void {
    this.targetTalent = talent;
    this.cursor.x = this.player.x;
    this.cursor.y = this.player.y;
    this.stopAutoWalk();
    playStartTargetingSound();
  }

  private endTargeting(talent: Talent): void {
    const ability = talent.ability;
    const target =
      ability.targetType === TargetType.ENEMY
        ? this.getEnemyAt(this.cursor.x, this.cursor.y)
        : this.tileMap.getCell(this.cursor.x, this.cursor.y);

    if (!target) {
      this.log(ability.targetType === TargetType.ENEMY ? 'Choose an enemy.' : 'Choose a tile.');
      return;
    }

    if (this.player.distanceTo(target) > ability.range) {
      this.log('Target out of range.', Palette.LIGHT_GRAY);
      return;
    }

    if (ability.cast(this.player, target)) {
      talent.cooldown = ability.cooldown;
      this.cancelTargeting();
    }
  }

  private cancelTargeting(): void {
    this.targetTalent = undefined;
  }

  isBlocked(x: number, y: number): boolean {
    return this.tileMap.isBlocked(x, y) || !!this.getActorAt(x, y);
  }

  getActorAt(x: number, y: number): Actor | undefined {
    for (let i = 0; i < this.actors.length; i++) {
      const actor = this.actors.get(i);
      if (actor.x === x && actor.y === y) {
        return actor;
      }
    }
    return undefined;
  }

  getEnemyAt(x: number, y: number): Enemy | undefined {
    const actor = this.getActorAt(x, y);
    return actor instanceof Enemy ? actor : undefined;
  }

  getEnemies(): Enemy[] {
    const result: Enemy[] = [];
    for (let i = 0; i < this.actors.length; i++) {
      const actor = this.actors.get(i);
      if (actor instanceof Enemy) {
        result.push(actor);
      }
    }
    return result;
  }

  private drawTileMap(): void {
    const x = this.viewport.x | 0;
    const y = this.viewport.y | 0;
    this.tileMapRenderer.draw(x, y, this.viewport.width, this.viewport.height);
  }

  /** Draws actors from top to bottom, so that lower actors overlap the ones behind them. */
  private drawActors(): void {
    const n = this.actors.length;
    const sortView = this.sortIndices.subarray(0, n);
    for (let i = 0; i < n; i++) {
      sortView[i] = i;
    }
    sortView.sort((a, b) => this.actors.get(a).y - this.actors.get(b).y);
    for (let i = 0; i < n; i++) {
      this.actors.get(sortView[i]).draw();
    }
  }

  /** Draws corner brackets around the cursor: yellow when in range, red when not. */
  private drawTargeting(): void {
    if (!this.targetTalent) {
      return;
    }
    const inRange = this.player.distanceTo(this.cursor) <= this.targetTalent.ability.range;
    const color = inRange ? Palette.YELLOW : Palette.RED;
    const x = this.cursor.x * TILE_SIZE - this.viewport.x;
    const y = this.cursor.y * TILE_SIZE - this.viewport.y;
    const far = TILE_SIZE - 2;
    for (const [cx, cy] of [
      [x, y],
      [x + far, y],
      [x, y + far],
      [x + far, y + far],
    ]) {
      const hx = cx === x ? cx : cx - 6;
      const vy = cy === y ? cy : cy - 6;
      fillRect(this.app, hx, cy, 8, 2, color);
      fillRect(this.app, cx, vy, 2, 8, color);
    }
  }

  private drawAnimations(): void {
    // Draw non-blocking animations, and only the first blocking animation
    let blockingCount = 0;
    for (const animation of this.animations) {
      if (blockingCount === 0 || !animation.blocking) {
        animation.draw(this);
      }
      if (animation.blocking) {
        blockingCount++;
      }
    }
  }

  private updateGameOver(gameOverTime: number): void {
    const app = this.app;
    drawShadowedCenteredString(app, CENTER_X, CENTER_Y, 'GAME OVER', Palette.RED, Palette.BLACK, 4);

    if (Date.now() - gameOverTime > GAME_OVER_DELAY) {
      const str = 'PRESS ENTER OR CLICK TO CONTINUE';
      drawShadowedCenteredString(
        app,
        CENTER_X,
        CENTER_Y + 80,
        str,
        Palette.YELLOW,
        Palette.BLACK,
        2
      );
      if (app.keyboard.isEnterKeyPressed() || app.mouse.isClicked()) {
        app.showTitleScreen();
      }
    }
  }
}
