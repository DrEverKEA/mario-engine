/**
 * Handles 2D platformer physics (gravity, velocity, and boundary collisions).
 * Configurable per game version (SMB1, SMB2, SMB3) via the constructor.
 */

export class PhysicsEngine {
    /**
       * @param {Object} [config={}] - Physics constants for the current game mode.
       * @param {number} [config.gravity=1500] - Downward acceleration in pixels/sec².
       * @param {number} [config.maxFallSpeed=800] - Terminal velocity in pixels/sec to prevent tunneling through floors.
       */
    constructor(config = {}) {
        this.gravity = config.gravity ?? 1500;
        this.maxFallSpeed = config.maxFallSpeed ?? 800;
    }

    /**
       * Updates an entity's position and velocity for a single frame using Euler integration.
       *
       * @param {Object} entity - Any game object with position, velocity, and hitbox dimensions.
       * @param {number} entity.x - Horizontal position (px).
       * @param {number} entity.y - Vertical position (px).
       * @param {number} entity.vx - Horizontal velocity (px/sec).
       * @param {number} entity.vy - Vertical velocity (px/sec).
       * @param {number} entity.width - Hitbox width (px).
       * @param {number} entity.height - Hitbox height (px).
       * @param {boolean} entity.isGrounded - True if the entity is currently resting on a solid surface.
       * @param {number} dt - Delta time in seconds.
       * @param {number} floorY - The Y-coordinate of the solid ground plane.
       */
    applyPhysics(entity, dt, floorY) {
        // 1. Apply gravity to vertical velocity (Acceleration -> Velocity)
        entity.vy += this.gravity * dt;

        // 2. Cap fall speed (Terminal Velocity) so Mario doesn't fall infinitely fast
        entity.vy = Math.min(entity.vy, this.maxFallSpeed);

        // 3. Apply velocities to position (Velocity -> Position)
        entity.x += entity.vx * dt;
        entity.y += entity.vy * dt;

        // 4. Resolve solid floor collision
        if (entity.y + entity.height >= floorY) {
            entity.y = floorY - entity.height;
            entity.vy = 0;
            entity.isGrounded = true;
        } else {
            entity.isGrounded = false;
        }
    }
}