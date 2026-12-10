/**
 * Color palette for debug tile rendering before sprite sheets are added.
 * @type {Object<number, string>}
 */
const TILE_COLORS = {
    1: '#8B4513', // Ground (Brown)
    2: '#B84A39', // Brick (Terracotta)
    3: '#F4B400', // Question Block (Gold)
    4: '#2E8B57', // Pipe (Green)
};

/**
 * Parses a JSON level grid, renders tiles to the canvas, and queries
 * solid tile collisions for the PhysicsEngine.
 */
export class TileMap {
    /**
     * @param {Object} levelData - Parsed JSON level object.
     * @param {number} levelData.tileSize - Width and height of each square tile in pixels.
     * @param {number[][]} levelData.grid - 2D array of tile IDs (0 = empty, >0 = solid).
     */
    constructor(levelData) {
        this.tileSize = levelData.tileSize;
        this.grid = levelData.grid;
        this.rows = this.grid.length;
        this.cols = this.grid[0]?.length ?? 0;
    }

    /**
     * Checks whether the tile at (col, row) is solid.
     *
     * @param {number} col - Grid column index.
     * @param {number} row - Grid row index.
     * @returns {boolean} True if the tile is solid.
     */
    isSolid(col, row) {
        if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) {
            return false;
        }
        return this.grid[row][col] !== 0;
    }

    /**
     * Returns bounding boxes for all solid tiles overlapping an entity's hitbox.
     *
     * @param {{ x: number, y: number, width: number, height: number }} entity
     * @returns {Array<{ left: number, right: number, top: number, bottom: number }>}
     */
    getSolidTilesInBounds(entity) {
        const epsilon = 0.001; // Prevents flush edges from falsely triggering adjacent tiles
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
                if (tileId === 0) continue;

                const x = col * this.tileSize;
                const y = row * this.tileSize;

                ctx.fillStyle = TILE_COLORS[tileId] ?? '#555';
                ctx.fillRect(x, y, this.tileSize, this.tileSize);

                // Subtle dark border so individual tiles are clearly visible
                ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
                ctx.strokeRect(x, y, this.tileSize, this.tileSize);
            }
        }
    }
}