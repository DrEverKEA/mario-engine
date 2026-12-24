/**
 * Base class for all physical game objects (players, enemies, items).
 * Holds the core position, velocity, and hitbox contract required by PhysicsEngine.
 */
export class Entity {
    /**
     * @param {Object} [config={}] - Initial entity configuration.
     * @param {number} [config.x=0] - Initial horizontal position (px).
     * @param {number} [config.y=0] - Initial vertical position (px).
     * @param {number} [config.width=32] - Hitbox width (px).
     * @param {number} [config.height=32] - Hitbox height (px).
     * @param {string} [config.color='magenta'] - Debug hitbox fill color.
     */
    constructor(config = {}) {
        this.x = config.x ?? 0;
        this.y = config.y ?? 0;
        this.width = config.width ?? 32;
        this.height = config.height ?? 32;
        this.color = config.color ?? 'magenta';

        /** @type {number} Horizontal velocity (px/sec) */
        this.vx = 0;

        /** @type {number} Vertical velocity (px/sec) */
        this.vy = 0;

        /** @type {boolean} True when resting on a solid surface */
        this.isGrounded = false;

        /** @type {boolean} False when the entity has been defeated or collected */
        this.isAlive = true;
    }

    /**
     * Renders the entity's debug hitbox to the 2D canvas.
     * Will be replaced or extended with sprite rendering later.
     *
     * @param {CanvasRenderingContext2D} ctx - The 2D canvas rendering context.
     */
    render(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}