/**
 * Handles 2D platformer physics (gravity, velocity, and AABB tile collisions).
 * Configurable per game version (SMB1, SMB2, SMB3) via the constructor.
 */
export class PhysicsEngine {
    /**
     * @param {Object} [config={}] - Physics constants for the current game mode.
     * @param {number} [config.gravity=1500] - Downward acceleration in pixels/sec².
     * @param {number} [config.maxFallSpeed=800] - Terminal velocity in pixels/sec.
     */
    constructor(config = {}) {
        this.gravity = config.gravity ?? 1500;
        this.maxFallSpeed = config.maxFallSpeed ?? 800;
    }

    /**
     * Updates an entity's position and resolves AABB collisions against a TileMap.
     *
     * @param {import('../entities/Entity').Entity} entity - The entity to update.
     * @param {number} dt - Delta time in seconds.
     * @param {import('../level/TileMap').TileMap} tileMap - The active level's tile map.
     * @param {function({ entity: Object, tile: Object, side: 'left' | 'right' | 'top' | 'bottom' }): void} [onTileCollision=null] - Optional callback fired on tile impacts.
     */
    applyPhysics(entity, dt, tileMap, onTileCollision = null) {
        // --- STEP 1: HORIZONTAL MOVEMENT & WALL COLLISIONS ---
        entity.x += entity.vx * dt;
        const horizontalHits = tileMap.getSolidTilesInBounds(entity);

        for (const tile of horizontalHits) {
            if (entity.vx > 0) {
                entity.x = tile.left - entity.width;
                entity.vx = 0;
                if (onTileCollision) {
                    onTileCollision({ entity, tile, side: 'right' });
                }
                break;
            } else if (entity.vx < 0) {
                entity.x = tile.right;
                entity.vx = 0;
                if (onTileCollision) {
                    onTileCollision({ entity, tile, side: 'left' });
                }
                break;
            }
        }

        // --- STEP 2: VERTICAL MOVEMENT, GRAVITY & FLOOR/CEILING COLLISIONS ---
        entity.vy += this.gravity * dt;
        entity.vy = Math.min(entity.vy, this.maxFallSpeed);
        entity.y += entity.vy * dt;
        entity.isGrounded = false;

        const verticalHits = tileMap.getSolidTilesInBounds(entity);

        for (const tile of verticalHits) {
            if (entity.vy > 0) {
                entity.y = tile.top - entity.height;
                entity.vy = 0;
                entity.isGrounded = true;
                if (onTileCollision) {
                    onTileCollision({ entity, tile, side: 'top' });
                }
                break;
            } else if (entity.vy < 0) {
                entity.y = tile.bottom;
                entity.vy = 0;
                if (onTileCollision) {
                    onTileCollision({ entity, tile, side: 'bottom' });
                }
                break;
            }
        }
    }

    /**
     * Checks whether two Axis-Aligned Bounding Boxes (entities) overlap.
     *
     * @param {{ x: number, y: number, width: number, height: number }} a
     * @param {{ x: number, y: number, width: number, height: number }} b
     * @returns {boolean} True if the two hitboxes intersect.
     */
    checkAABBOverlap(a, b) {
        return (
            a.x < b.x + b.width &&
            a.x + a.width > b.x &&
            a.y < b.y + b.height &&
            a.y + a.height > b.y
        );
    }
}