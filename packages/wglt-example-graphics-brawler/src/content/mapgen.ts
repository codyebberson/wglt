import { getTileId, Rect, type RNG, TileMap } from 'wglt';
import { TILE_SIZE } from '../core/constants';

const MAP_WIDTH = 16;
const MAP_HEIGHT = 16;
const SHEET_SIZE = 1024;

const TILES_PER_ROW = SHEET_SIZE / TILE_SIZE;
const FLOOR_LAYER = 0;
const FURNITURE_LAYER = 1;

/** Floor tile variations, picked at random. Columns and rows in the sprite sheet, in tiles. */
const FLOOR_TILES = [15, 16, 17, 18].map((column) => getTileId(column, 7, TILES_PER_ROW));

/** A block of tiles in the sprite sheet, measured in tiles. */
interface Furniture {
  readonly column: number;
  readonly row: number;
  readonly width: number;
  readonly height: number;
}

const BAR: Furniture = { column: 16, row: 3, width: 16, height: 3 };
const TABLE: Furniture = { column: 12, row: 1, width: 2, height: 2 };
const POOL_TABLE: Furniture = { column: 19, row: 1, width: 3, height: 2 };

/** Creates the bar room: a counter along the top, with tables and pool tables. */
export function createBarMap(rng: RNG): TileMap {
  const map = new TileMap(MAP_WIDTH, MAP_HEIGHT, 2, new Rect(0, 0, TILE_SIZE, TILE_SIZE));

  for (let y = 0; y < MAP_HEIGHT; y++) {
    for (let x = 0; x < MAP_WIDTH; x++) {
      map.setTile(x, y, FLOOR_LAYER, FLOOR_TILES[rng.nextRange(0, FLOOR_TILES.length)]);
      map.setBlocked(x, y, false);

      // No fog of war: every tile is always visible
      const cell = map.getCell(x, y);
      if (cell) {
        cell.visible = true;
      }
    }
  }

  addFurniture(map, BAR, 0, 0);
  addFurniture(map, TABLE, 1, 5);
  addFurniture(map, TABLE, 5, 5);
  addFurniture(map, TABLE, 9, 5);
  addFurniture(map, TABLE, 13, 5);
  addFurniture(map, TABLE, 1, 9);
  addFurniture(map, TABLE, 13, 9);
  addFurniture(map, POOL_TABLE, 2, 13);
  addFurniture(map, POOL_TABLE, 7, 13);
  addFurniture(map, POOL_TABLE, 12, 13);
  return map;
}

function addFurniture(map: TileMap, furniture: Furniture, x: number, y: number): void {
  for (let dy = 0; dy < furniture.height; dy++) {
    for (let dx = 0; dx < furniture.width; dx++) {
      const tile = getTileId(furniture.column + dx, furniture.row + dy, TILES_PER_ROW);
      map.setTile(x + dx, y + dy, FURNITURE_LAYER, tile);
      map.setBlocked(x + dx, y + dy, true);
    }
  }
}
