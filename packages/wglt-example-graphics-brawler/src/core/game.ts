import {
  AppState,
  ArrayList,
  type Color,
  computePath,
  fromRgb,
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
import { type Ability, castAbility, isInArea } from './ability';
import type { Actor } from './actor';
import type { Animation } from './animations/animation';
import type { App } from './app';
import { CENTER_X, CENTER_Y, HEIGHT, MAX_ACTORS, TILE_SIZE, WIDTH } from './constants';
import { drawShadowedCenteredString, fillRect } from './draw';
import { Enemy } from './enemy';
import { RewardDialog } from './gui/rewarddialog';
import { Palette } from './palette';
import type { Player } from './player';
import { chooseRewards } from './rewards';
import type { Scenario } from './scenario';
import { playCancelTargetingSound, playRewardSound, playStartTargetingSound } from './sounds';
import type { Talent } from './talent';

/** Milliseconds before the game over screen accepts input. */
const GAME_OVER_DELAY = 2000;

/** Tile shading while targeting: tiles in range, valid targets, and the area an ability hits. */
const RANGE_COLOR = fromRgb(255, 255, 255, 28);
const VALID_TARGET_COLOR = fromRgb(255, 255, 0, 72);
const AREA_COLOR = fromRgb(255, 0, 0, 80);

/** Number of rewards offered after each level. */
const REWARD_CHOICES = 3;

export class Game extends AppState<App> {
  readonly scenario: Scenario;
  readonly viewport: Rect;
  readonly rng: RNG;
  /** The player and enemies. The player is always first. */
  readonly actors: ArrayList<Actor>;
  readonly player: Player;
  readonly animations: Animation[];
  readonly messageLog: MessageLog;
  /** The tile the player is pointing at, with the mouse or the keyboard while targeting. */
  readonly cursor: Vec2;
  /** Ids of rewards taken this run. */
  readonly takenRewards: Set<string>;
  private readonly sortIndices: Uint32Array;
  tileMap: TileMap;
  tileMapRenderer: TileMapRenderer;
  levelIndex: number;
  score: number;
  gameOverTime?: number;
  /** True while a blocking animation plays. The player cannot act until it finishes. */
  blocked: boolean;
  private turnIndex: number;
  private targetTalent?: Talent;
  private rewardDialog?: RewardDialog;
  private path?: TileMapCell[];
  private pathIndex: number;

  constructor(app: App, scenario: Scenario) {
    super(app);
    this.scenario = scenario;
    this.viewport = new Rect(0, 0, WIDTH, HEIGHT);
    this.rng = new RNG();
    this.actors = new ArrayList<Actor>();
    this.animations = [];
    this.messageLog = new MessageLog(new Rect(1, HEIGHT - 50, 100, 50));
    this.cursor = new Vec2(-1, -1);
    this.takenRewards = new Set();
    this.sortIndices = new Uint32Array(MAX_ACTORS);
    this.levelIndex = 0;
    this.score = 0;
    this.blocked = false;
    this.turnIndex = 0;
    this.pathIndex = 0;

    this.tileMap = scenario.createMap(this);
    this.tileMapRenderer = new TileMapRenderer(app, this.tileMap);
    this.centerViewport();

    this.player = scenario.createPlayer(this);
    this.actors.add(this.player);
    scenario.startLevel(this, this.levelIndex);
  }

  get tileSize(): Rect {
    return this.tileMap.tileSize;
  }

  /** Replaces the map, such as at the start of a new level. */
  setMap(tileMap: TileMap): void {
    this.tileMapRenderer.dispose();
    this.tileMap = tileMap;
    this.tileMapRenderer = new TileMapRenderer(this.app, tileMap);
    this.centerViewport();
  }

  private centerViewport(): void {
    this.viewport.x = -(WIDTH - this.tileMap.width * TILE_SIZE) / 2;
    this.viewport.y = -(HEIGHT - this.tileMap.height * TILE_SIZE) / 2;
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
      !this.rewardDialog &&
      this.actors.get(this.turnIndex) === this.player &&
      this.player.ap > 0 &&
      !this.blocked
    );
  }

  update(): void {
    if (!this.app.gui.handleInput()) {
      this.updateAnimations();
      if (this.player.hp > 0 && !this.rewardDialog) {
        this.updateActors();
        if (this.getEnemies().length === 0 && this.animations.length === 0) {
          this.endLevel();
        }
      }
    }

    this.drawTileMap();
    this.drawTargetTiles();
    this.drawActors();
    this.drawTargeting();
    this.drawAnimations();
    this.app.gui.draw();

    if (this.gameOverTime) {
      this.updateGameOver(this.gameOverTime);
    }
  }

  /** Offers rewards for clearing the level, then starts the next one. */
  private endLevel(): void {
    this.cancelTargeting();
    this.stopAutoWalk();
    const choices = chooseRewards(
      this.scenario.rewards,
      this,
      this.takenRewards,
      REWARD_CHOICES,
      this.rng
    );
    if (choices.length === 0) {
      this.startNextLevel();
      return;
    }

    const dialog = new RewardDialog(choices, (reward) => {
      reward.apply(this);
      this.takenRewards.add(reward.id);
      this.log(`You got ${reward.name}!`, Palette.YELLOW);
      playRewardSound();
      dialog.close();
      this.rewardDialog = undefined;
      this.startNextLevel();
    });
    this.rewardDialog = dialog;
    this.app.gui.addChild(dialog);
  }

  private startNextLevel(): void {
    this.levelIndex++;
    // Every level starts fresh: all abilities ready, and the player moves first
    for (const talent of this.player.talents) {
      talent.cooldown = 0;
    }
    this.turnIndex = 0;
    this.player.ap = 1;
    this.scenario.startLevel(this, this.levelIndex);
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
        this.cursor.x = Math.max(0, Math.min(this.tileMap.width - 1, this.cursor.x + moveKey.x));
        this.cursor.y = Math.max(0, Math.min(this.tileMap.height - 1, this.cursor.y + moveKey.y));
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
      // Any bump ends a walk, so a click on an enemy is a single attack
      const walkedIntoEnemy = !!this.path && this.pathIndex > 1;
      this.stopAutoWalk();
      if (walkedIntoEnemy) {
        // Reached an enemy partway along a path: stop, and let the player decide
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

  /** Uses a talent: right away for self abilities, otherwise after choosing a target. */
  useTalent(talent: Talent): void {
    this.stopAutoWalk();
    if (talent.ability.targeting === 'self') {
      this.castTalent(talent, this.player);
      return;
    }
    this.targetTalent = talent;
    this.cursor.x = this.player.x;
    this.cursor.y = this.player.y;
    playStartTargetingSound();
  }

  private endTargeting(talent: Talent): void {
    const ability = talent.ability;
    const cursor = this.cursor;
    const inMap = !!this.tileMap.getCell(cursor.x, cursor.y);
    let error: string | undefined;
    if (ability.targeting === 'enemy' && !this.getEnemyAt(cursor.x, cursor.y)) {
      error = 'Choose an enemy.';
    } else if (ability.targeting === 'freeTile' && (!inMap || this.isBlocked(cursor.x, cursor.y))) {
      error = 'Choose an empty tile.';
    } else if (!inMap) {
      error = 'Choose a tile.';
    } else if (this.player.distanceTo(cursor) > ability.range) {
      error = 'Target out of range.';
    }

    if (error) {
      this.log(error, Palette.LIGHT_GRAY);
      return;
    }
    if (this.castTalent(talent, cursor)) {
      this.cancelTargeting();
    }
  }

  private castTalent(talent: Talent, target: PointLike): boolean {
    if (!castAbility(talent.ability, this.player, target)) {
      return false;
    }
    talent.cooldown = talent.ability.cooldown;
    return true;
  }

  private cancelTargeting(): void {
    this.targetTalent = undefined;
  }

  isBlocked(x: number, y: number): boolean {
    return this.tileMap.isBlocked(x, y) || !!this.getActorAt(x, y);
  }

  getActorAt(x: number, y: number): Actor | undefined {
    for (const actor of this.actors) {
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
    return [...this.actors].filter((actor) => actor instanceof Enemy);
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

  /** Returns whether the player could choose a tile as the target for an ability. */
  private isValidTarget(ability: Ability, x: number, y: number): boolean {
    if (!this.tileMap.getCell(x, y) || this.player.distanceTo({ x, y }) > ability.range) {
      return false;
    }
    if (ability.targeting === 'enemy') {
      return !!this.getEnemyAt(x, y);
    }
    if (ability.targeting === 'freeTile') {
      return !this.isBlocked(x, y);
    }
    return true;
  }

  /**
   * While targeting, shades the tiles in range, brighter where the target is valid.
   * When the cursor is on a valid target, tints the tiles an area ability would hit.
   */
  private drawTargetTiles(): void {
    const ability = this.targetTalent?.ability;
    if (!ability) {
      return;
    }
    const showArea =
      ability.area.shape !== 'target' && this.isValidTarget(ability, this.cursor.x, this.cursor.y);
    // When every tile in range is valid, highlighting them all would only add noise
    const highlightValid = ability.targeting !== 'tile';

    for (let y = 0; y < this.tileMap.height; y++) {
      for (let x = 0; x < this.tileMap.width; x++) {
        let color: Color | undefined;
        if (showArea && isInArea(ability.area, x - this.cursor.x, y - this.cursor.y)) {
          color = AREA_COLOR;
        } else if (highlightValid && this.isValidTarget(ability, x, y)) {
          color = VALID_TARGET_COLOR;
        } else if (this.player.distanceTo({ x, y }) <= ability.range) {
          color = RANGE_COLOR;
        }
        if (color) {
          const px = x * TILE_SIZE - this.viewport.x;
          const py = y * TILE_SIZE - this.viewport.y;
          fillRect(this.app, px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2, color);
        }
      }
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
