import { describe, it, expect } from 'vitest';
import { TileMap, TILE_IDS } from './TileMap';

describe('TileMap (Interactive Tiles)', () => {
  it('clones the level grid so mutations do not affect the original data', () => {
    const originalData = {
      tileSize: 40,
      grid: [[TILE_IDS.QUESTION]],
    };

    const tileMap = new TileMap(originalData);
    tileMap.bumpTile(0, 0);

    expect(tileMap.getTile(0, 0)).toBe(TILE_IDS.USED_BLOCK);
    expect(originalData.grid[0][0]).toBe(TILE_IDS.QUESTION);
  });

  it('turns a Question Block into a solid Used Block and yields COIN on bump', () => {
    const tileMap = new TileMap({
      tileSize: 40,
      grid: [[TILE_IDS.QUESTION]],
    });

    const firstBump = tileMap.bumpTile(0, 0);
    expect(firstBump).toBe('COIN');
    expect(tileMap.getTile(0, 0)).toBe(TILE_IDS.USED_BLOCK);
    expect(tileMap.isSolid(0, 0)).toBe(true);

    // Bumping the used block again does nothing
    const secondBump = tileMap.bumpTile(0, 0);
    expect(secondBump).toBeNull();
    expect(tileMap.getTile(0, 0)).toBe(TILE_IDS.USED_BLOCK);
  });

  it('only shatters a Brick when isBig is true', () => {
    const tileMap = new TileMap({
      tileSize: 40,
      grid: [[TILE_IDS.BRICK]],
    });

    // Small Mario cannot shatter bricks
    expect(tileMap.bumpTile(0, 0, false)).toBe('BRICK_BUMPED');
    expect(tileMap.getTile(0, 0)).toBe(TILE_IDS.BRICK);

    // Big Mario shatters bricks
    expect(tileMap.bumpTile(0, 0, true)).toBe('BRICK_SHATTERED');
    expect(tileMap.getTile(0, 0)).toBe(TILE_IDS.EMPTY);
    expect(tileMap.isSolid(0, 0)).toBe(false);
  });
});