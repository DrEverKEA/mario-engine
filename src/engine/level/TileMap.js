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
};

/**
 * Color palette for debug tile rendering before sprite sheets are added.
 * @type {Object<number, string>}
 */
const TILE_COLORS = {
    [TILE_IDS.GROUND]: '#8B4513', // Ground (Brown)
    [TILE_IDS.BRICK]: '#B84A39', // Brick (Terracotta)
    [TILE_IDS.QUESTION]: '#F4B400', // Question Block (Gold)
    [TILE_IDS.PIPE]: '#2E8B57', // Pipe (Green)
    [TILE_IDS.USED_BLOCK]: '#7A5C38', // Used Question Block (Muted Bronze)
};

/**
 * Parses a JSON level grid, renders tiles to the canvas, handles tile
 * interactions, and queries solid tile collisions for the PhysicsEngine.
 */
export class TileMap {
    /**
     * @param {Object} levelData - Parsed JSON level object.
     * @param {number} levelData.tileSize - Width and height of each square tile in pixels.
     * @param {number[][]} levelData.grid - 2D array of tile IDs (0 = empty, >0 = solid).
     */
    constructor(levelData) {
        this.tileSize = levelData.tileSize;
        // Clone the 2D grid so breaking bricks/bumping blocks doesn't mutate the imported JSON
        this.grid = levelData.grid.map((row) => [...row]);
        this.rows = this.grid.length;
        this.cols = this.grid[0]?.length ?? 0;
    }

    /**
     * Returns the tile ID at (col, row), or 0 if out of bounds.
     *
     * @param {number} col - Grid column index.
     * @param {number} row - Grid row index.
     * @returns {number}
     */
    getTile(col, row) {
        if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) {
            return TILE_IDS.EMPTY;
        }
        return this.grid[row][col];
    }

    /**
     * Updates the tile ID at (col, row) if within bounds.
     *
     * @param {number} col - Grid column index.
     * @param {number} row - Grid row index.
     * @param {number} tileId - New tile ID.
     */
    setTile(col, row, tileId) {
        if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) {
            return;
        }
        this.grid[row][col] = tileId;
    }

    /**
     * Checks whether the tile at (col, row) is solid.
     *
     * @param {number} col - Grid column index.
     * @param {number} row - Grid row index.
     * @returns {boolean} True if the tile is solid.
     */
    isSolid(col, row) {
        return this.getTile(col, row) !== TILE_IDS.EMPTY;
    }

    /**
     * Handles an entity bumping a tile from below.
     * - Question Blocks (3) turn into Used Blocks (5) and yield 'COIN'.
     * - Bricks (2) shatter into empty space (0) and yield 'BRICK_SHATTERED'.
     *
     * @param {number} col - Grid column index.
     * @param {number} row - Grid row index.
     * @returns {'COIN' | 'BRICK_SHATTERED' | null} The interaction result, or null if non-interactive.
     */
    bumpTile(col, row) {
        const tileId = this.getTile(col, row);

        if (tileId === TILE_IDS.QUESTION) {
            this.setTile(col, row, TILE_IDS.USED_BLOCK);
            return 'COIN';
        }

        if (tileId === TILE_IDS.BRICK) {
            this.setTile(col, row, TILE_IDS.EMPTY);
            return 'BRICK_SHATTERED';
        }

        return null;
    }

    /**
     * Returns bounding boxes and grid metadata for all solid tiles overlapping an entity.
     *
     * @param {{ x: number, y: number, width: number, height: number }} entity
     * @returns {Array<{ left: number, right: number, top: number, bottom: number, col: number, row: number, tileId: number }>}
     */
    getSolidTilesInBounds(entity) {
        const epsilon = 0.001;
        const leftCol = Math.floor(entity.x / this.tileSize);
        const rightCol = Math.floor((entity.x + entity.width - epsilon) / this.tileSize);
        const topRow = Math.floor(entity.y / this.tileSize);
        const bottomRow = Math.floor((entity.y + entity.height - epsilon) / this.tileSize);

        const tiles = [];

        for (let row = topRow; row <= bottomRow; row++) {
            for (let col = leftCol; col <= rightCol; col++) {
                const tileId = this.getTile(col, row);
                if (tileId !== TILE_IDS.EMPTY) {
                    tiles.push({
                        left: col * this.tileSize,
                        right: (col + 1) * this.tileSize,
                        top: row * this.tileSize,
                        bottom: (row + 1) * this.tileSize,
                        col,
                        row,
                        tileId,
                    });
                }
            }
        }

        return tiles;
    }

    /**
     * Draws all non-empty tiles in the level to the 2D canvas.
     *
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx) {
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const tileId = this.grid[row][col];
                if (tileId === TILE_IDS.EMPTY) continue;

                const x = col * this.tileSize;
                const y = row * this.tileSize;

                ctx.fillStyle = TILE_COLORS[tileId] ?? '#555';
                ctx.fillRect(x, y, this.tileSize, this.tileSize);

                ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
                ctx.strokeRect(x, y, this.tileSize, this.tileSize);
            }
        }
    }
}