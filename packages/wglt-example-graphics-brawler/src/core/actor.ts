import { type Color, type PointLike, type Sprite, Vec2 } from 'wglt';
import type { AI } from './ai/ai';
import { BumpAnimation } from './animations/bump';
import { FloatingTextAnimation } from './animations/floatingtext';
import { SlideAnimation } from './animations/slide';
import type { Game } from './game';
import { Palette } from './palette';
import { playHitSound, playWalkSound } from './sounds';

/** Which side an actor is on. Abilities only affect actors on the other side. */
export type Faction = 'player' | 'enemy';

/** A character on the map: the player or an enemy. Actors block each other. */
export class Actor implements PointLike {
  readonly game: Game;
  readonly name: string;
  readonly sprite: Sprite;
  readonly faction: Faction;
  /** Pixel offset from the actor's tile, used to animate sliding and bumping. */
  readonly offset: Vec2;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  /** Damage dealt by a plain melee attack. */
  damage: number;
  /** Subtracted from all damage taken, down to a minimum of 1. */
  armor: number;
  /** Action points left this turn. Moving or attacking costs one. */
  ap: number;
  flipped: boolean;
  ai?: AI;

  constructor(
    game: Game,
    x: number,
    y: number,
    name: string,
    sprite: Sprite,
    faction: Faction,
    hp: number,
    damage: number
  ) {
    this.game = game;
    this.x = x;
    this.y = y;
    this.name = name;
    this.sprite = sprite;
    this.faction = faction;
    this.offset = new Vec2(0, 0);
    this.hp = hp;
    this.maxHp = hp;
    this.damage = damage;
    this.armor = 0;
    this.ap = 1;
    this.flipped = false;
  }

  get pixelX(): number {
    return this.x * this.game.tileSize.width + this.offset.x;
  }

  get pixelY(): number {
    return this.y * this.game.tileSize.height + this.offset.y;
  }

  isHostileTo(other: Actor): boolean {
    return this.faction !== other.faction;
  }

  distanceTo(other: PointLike): number {
    return Math.hypot(other.x - this.x, other.y - this.y);
  }

  startTurn(): void {
    this.ap = 1;
  }

  move(dx: number, dy: number, slideCount = 4): boolean {
    const destX = this.x + dx;
    const destY = this.y + dy;
    if (this.game.isBlocked(destX, destY)) {
      return false;
    }

    // The actor technically moves instantly.
    // However, we set the offset such that it looks like the actor slides over time.
    this.x = destX;
    this.y = destY;
    this.ap--;
    this.offset.x = -dx * this.game.tileSize.width;
    this.offset.y = -dy * this.game.tileSize.height;
    this.face(this.x + dx);

    const xSpeed = this.game.tileSize.width / slideCount;
    const ySpeed = this.game.tileSize.height / slideCount;
    this.game.addAnimation(new SlideAnimation(this, dx * xSpeed, dy * ySpeed, slideCount));
    this.game.blocked = true;

    if (this.game.player === (this as Actor)) {
      playWalkSound();
    }
    return true;
  }

  /** Takes one step toward a target, trying diagonals first, then the longer axis. */
  moveToward(targetX: number, targetY: number): boolean {
    const dx = Math.sign(targetX - this.x);
    const dy = Math.sign(targetY - this.y);
    if (dx !== 0 && dy !== 0 && this.move(dx, dy)) {
      return true;
    }
    if (Math.abs(targetX - this.x) > Math.abs(targetY - this.y)) {
      return (dx !== 0 && this.move(dx, 0)) || (dy !== 0 && this.move(0, dy));
    }
    return (dy !== 0 && this.move(0, dy)) || (dx !== 0 && this.move(dx, 0));
  }

  attack(target: Actor, damage = this.damage): void {
    const dealt = target.takeDamage(damage);
    this.game.log(`${this.name} hits ${target.name} for ${dealt}.`, Palette.GRAY);
    playHitSound();
    this.ap--;
    this.face(target.x);
    this.game.addAnimation(new BumpAnimation(this, target));
    this.game.blocked = true;
  }

  /** Takes damage, reduced by armor. Returns the damage dealt. */
  takeDamage(damage: number): number {
    if (this.hp <= 0) {
      // Already dead
      return 0;
    }
    const dealt = Math.max(1, damage - this.armor);
    this.hp = Math.max(0, this.hp - dealt);
    this.addFloatingText(dealt.toString(), Palette.RED);
    if (this.hp === 0) {
      this.game.actors.remove(this);
      this.onDeath();
    }
    return dealt;
  }

  addFloatingText(str: string, color: Color): void {
    this.game.addAnimation(new FloatingTextAnimation(this, str, color));
  }

  /** Flips the sprite to face a column on the map. */
  face(x: number): void {
    if (x < this.x) {
      this.flipped = true;
    } else if (x > this.x) {
      this.flipped = false;
    }
  }

  draw(): void {
    // Horizontally centered on the tile, and standing slightly above its bottom edge
    const tileSize = this.game.tileSize;
    this.sprite.draw(
      this.game.app,
      this.pixelX - this.game.viewport.x + (tileSize.width - this.sprite.width) / 2,
      this.pixelY - this.game.viewport.y + (tileSize.height - this.sprite.height) - 4,
      this.flipped
    );
  }

  onDeath(): void {}
}
