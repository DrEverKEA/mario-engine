/**
 * Standard tile type IDs used in JSON level grids.
 */
export const TILE_IDS = {
    EMPTY: 0,
    GROUND: 1,
    BRICK: 2,
    QUESTION: 3,
    PIPE: 4,
    USED_BLOCK: 5,
    MUSHROOM_BLOCK: 6,
    FLAGPOLE: 7,
    STAR_BLOCK: 8,
    CHECKPOINT: 9,
};

/**
 * Color palette for debug tile rendering before sprite sheets are added.
 * @type {Object<number, string>}
 */
const TILE_COLORS = {
    [TILE_IDS.GROUND]: '#8B4513',
    [TILE_IDS.BRICK]: '#B84A39',
    [TILE_IDS.QUESTION]: '#F4B400',
    [TILE_IDS.PIPE]: '#2E8B57',
    [TILE_IDS.USED_BLOCK]: '#7A5C38',
    [TILE_IDS.MUSHROOM_BLOCK]: '#F4B400',
    [TILE_IDS.FLAGPOLE]: '#E8F5E9',
    [TILE_IDS.STAR_BLOCK]: '#F4B400',
    [TILE_IDS.CHECKPOINT]: '#00E676',
};

const TILE_SPRITES = {
    [TILE_IDS.GROUND]: 'tile_ground',
    [TILE_IDS.BRICK]: 'tile_brick',
    [TILE_IDS.QUESTION]: 'tile_question',
    [TILE_IDS.MUSHROOM_BLOCK]: 'tile_question',
    [TILE_IDS.USED_BLOCK]: 'tile_used',
    [TILE_IDS.PIPE]: 'tile_pipe',
    [TILE_IDS.STAR_BLOCK]: 'tile_question',
};

export class TileMap {
    constructor(levelData) {
        this.tileSize = levelData.tileSize;
        this.grid = levelData.grid.map((row) => [...row]);
        this.rows = this.grid.length;
        this.cols = this.grid[0]?.length ?? 0;
    }

    getTile(col, row) {
        if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) {
            return TILE_IDS.EMPTY;
        }
        return this.grid[row][col];
    }

    setTile(col, row, tileId) {
        if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) {
            return;
        }
        this.grid[row][col] = tileId;
    }

    /**
     * Flagpoles and empty sky are non-solid; all other tiles block movement.
     */
    isSolid(col, row) {
        const tileId = this.getTile(col, row);
        return (
            tileId !== TILE_IDS.EMPTY &&
            tileId !== TILE_IDS.FLAGPOLE &&
            tileId !== TILE_IDS.CHECKPOINT
        );
    }

    /**
     * Handles an entity bumping a tile from below.
     *
     * @param {number} col
     * @param {number} row
     * @param {boolean} [isBig=false] - Only Big Mario can shatter bricks.
     * @returns {'COIN' | 'MUSHROOM' | 'BRICK_SHATTERED' | 'BRICK_BUMPED' | null}
     */
    bumpTile(col, row, isBig = false) {
        const tileId = this.getTile(col, row);

        if (tileId === TILE_IDS.QUESTION) {
            this.setTile(col, row, TILE_IDS.USED_BLOCK);
            return 'COIN';
        }

        if (tileId === TILE_IDS.MUSHROOM_BLOCK) {
            this.setTile(col, row, TILE_IDS.USED_BLOCK);
            return 'MUSHROOM';
        }

        if (tileId === TILE_IDS.STAR_BLOCK) {
            this.setTile(col, row, TILE_IDS.USED_BLOCK);
            return 'STAR';
        }

        if (tileId === TILE_IDS.BRICK) {
            if (isBig) {
                this.setTile(col, row, TILE_IDS.EMPTY);
                return 'BRICK_SHATTERED';
            }
            return 'BRICK_BUMPED';
        }

        return null;
    }

    /**
     * Checks if an entity's hitbox overlaps any tile of a specific tileId (e.g., FLAGPOLE).
     *
     * @param {{ x: number, y: number, width: number, height: number }} entity
     * @param {number} targetTileId
     * @returns {boolean}
     */
    isTouchingTile(entity, targetTileId) {
        const epsilon = 0.001;
        const leftCol = Math.floor(entity.x / this.tileSize);
        const rightCol = Math.floor((entity.x + entity.width - epsilon) / this.tileSize);
        const topRow = Math.floor(entity.y / this.tileSize);
        const bottomRow = Math.floor((entity.y + entity.height - epsilon) / this.tileSize);

        for (let row = topRow; row <= bottomRow; row++) {
            for (let col = leftCol; col <= rightCol; col++) {
                if (this.getTile(col, row) === targetTileId) {
                    return true;
                }
            }
        }
        return false;
    }

    getSolidTilesInBounds(entity) {
        const epsilon = 0.001;
        const leftCol = Math.floor(entity.x / this.tileSize);
        const rightCol = Math.floor((entity.x + entity.width - epsilon) / this.tileSize);
        const topRow = Math.floor(entity.y / this.tileSize);
        const bottomRow = Math.floor((entity.y + entity.height - epsilon) / this.tileSize);

        const tiles = [];

        for (let row = topRow; row <= bottomRow; row++) {
            for (let col = leftCol; col <= rightCol; col++) {
                if (this.isSolid(col, row)) {
                    tiles.push({
                        left: col * this.tileSize,
                        right: (col + 1) * this.tileSize,
                        top: row * this.tileSize,
                        bottom: (row + 1) * this.tileSize,
                        col,
                        row,
                        tileId: this.getTile(col, row),
                    });
                }
            }
        }

        return tiles;
    }

    render(ctx, spriteSheet = null) {
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const tileId = this.grid[row][col];
                if (tileId === TILE_IDS.EMPTY) continue;

                const x = col * this.tileSize;
                const y = row * this.tileSize;

                if (tileId === TILE_IDS.FLAGPOLE) {
                    // Draw a thin centered flagpole
                    ctx.fillStyle = TILE_COLORS[tileId];
                    ctx.fillRect(x + this.tileSize * 0.4, y, this.tileSize * 0.2, this.tileSize);
                    continue;
                }

                if (tileId === TILE_IDS.CHECKPOINT) {
                    ctx.fillStyle = '#CFD8DC';
                    ctx.fillRect(x + this.tileSize * 0.45, y, this.tileSize * 0.12, this.tileSize);
                    ctx.fillStyle = TILE_COLORS[tileId];
                    ctx.fillRect(x + this.tileSize * 0.57, y + 4, this.tileSize * 0.38, this.tileSize * 0.35);
                    continue;
                }

                const spriteName = TILE_SPRITES[tileId];
                if (spriteSheet && spriteName && spriteSheet.has(spriteName)) {
                    spriteSheet.draw(spriteName, ctx, x, y, this.tileSize, this.tileSize);
                    continue;
                }

                ctx.fillStyle = TILE_COLORS[tileId] ?? '#555';
                ctx.fillRect(x, y, this.tileSize, this.tileSize);

                ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
                ctx.strokeRect(x, y, this.tileSize, this.tileSize);
            }
        }
    }
}