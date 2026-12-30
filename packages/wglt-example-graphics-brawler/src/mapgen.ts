import { getTileId, TileMap } from 'wglt';
import { Player } from './actors/player';
import { TILE_SIZE } from './constants';
import type { Game } from './game';

const MAP_WIDTH = 16;
const MAP_HEIGHT = 16;
const TILES_PER_ROW = 1024 / TILE_SIZE;
// const FLOOR_TILES = [getTileId(1, 1), getTileId(2, 1), getTileId(3, 1)];
const FLOOR_TILES = [
  getTileId(15, 7, TILES_PER_ROW),
  getTileId(16, 7, TILES_PER_ROW),
  getTileId(17, 7, TILES_PER_ROW),
  getTileId(18, 7, TILES_PER_ROW),
];

export function createMap(game: Game): void {
  const map = game.tileMap;
  const player = game.player as Player;

  // Clear all entities
  game.entities.clear();
  game.entities.add(player);

  // Reset all FOV data
  map.clear();

  // Clear the map to all floor
  for (let y = 0; y < MAP_HEIGHT; y++) {
    for (let x = 0; x < MAP_WIDTH; x++) {
      map.setTile(x, y, 0, FLOOR_TILES[Math.floor(Math.random() * FLOOR_TILES.length)]);
      map.setAnimated(x, y, 0, false);
      map.setBlocked(x, y, false);
    }
  }

  addBar(map);
  addTable(map, 1, 5);
  addTable(map, 5, 5);
  addTable(map, 9, 5);
  addTable(map, 13, 5);
  addTable(map, 1, 9);
  addTable(map, 13, 9);
  addPoolTable(map, 2, 13);
  addPoolTable(map, 7, 13);
  addPoolTable(map, 12, 13);

  // Reset field-of-view
  map.resetFov();

  player.x = 7;
  player.y = 7;

  // game.entities.add(new Punk(game, 15, 4));
  // game.entities.add(new Flamer(game, 15, 5));
  // game.entities.add(new Slasher(game, 15, 6));
  // game.entities.add(new Shadow(game, 15, 7));
  // game.entities.add(new Agent(game, 15, 8));
  // game.entities.add(new Brute(game, 15, 9));

  // Initial FOV
  game.recomputeFov();
}

function addBar(map: TileMap): void {
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 16; x++) {
      map.setTile(x, y, 1, getTileId(512 / TILE_SIZE + x, 96 / TILE_SIZE + y, TILES_PER_ROW));
      map.setAnimated(x, y, 1, false);
      map.setBlocked(x, y, true, false);
    }
  }
}

function addTable(map: TileMap, tableX: number, tableY: number): void {
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 2; x++) {
      map.setTile(
        tableX + x,
        tableY + y,
        1,
        getTileId(384 / TILE_SIZE + x, 32 / TILE_SIZE + y, TILES_PER_ROW)
      );
      map.setAnimated(tableX + x, tableY + y, 1, false);
      map.setBlocked(tableX + x, tableY + y, true, false);
    }
  }
}

function addPoolTable(map: TileMap, tableX: number, tableY: number): void {
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 3; x++) {
      map.setTile(
        tableX + x,
        tableY + y,
        1,
        getTileId(608 / TILE_SIZE + x, 32 / TILE_SIZE + y, TILES_PER_ROW)
      );
      map.setAnimated(tableX + x, tableY + y, 1, false);
      map.setBlocked(tableX + x, tableY + y, true, false);
    }
  }
}
