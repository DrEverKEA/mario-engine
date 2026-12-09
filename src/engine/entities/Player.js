import { Entity } from './Entity';

/**
 * Represents a playable character (Mario, Luigi, etc.).
 * Translates abstract InputHandler actions into horizontal velocity and jumping.
 *
 * @extends Entity
 */
export class Player extends Entity {
    /**
     * @param {Object} [config={}] - Player configuration.
     * @param {number} [config.x=50] - Starting X position (px).
     * @param {number} [config.y=100] - Starting Y position (px).
     * @param {number} [config.width=32] - Hitbox width (px).
     * @param {number} [config.height=32] - Hitbox height (px).
     * @param {string} [config.color='red'] - Debug hitbox color.
     * @param {number} [config.speed=250] - Horizontal run speed (px/sec).
     * @param {number} [config.jumpForce=-620] - Initial upward velocity on jump (px/sec).
     */
    constructor(config = {}) {
        // Pass base physical properties up to the Entity constructor
        super({
            x: config.x ?? 50,
            y: config.y ?? 100,
            width: config.width ?? 32,
            height: config.height ?? 32,
            color: config.color ?? 'red',
        });

        this.speed = config.speed ?? 250;
        this.jumpForce = config.jumpForce ?? -620;
    }

    /**
     * Reads the current input state and updates the player's velocity.
     *
     * @param {import('../input/InputHandler').InputHandler} input - The active input handler.
     */
    handleInput(input) {
        if (input.isActionActive('RIGHT')) {
            this.vx = this.speed;
        } else if (input.isActionActive('LEFT')) {
            this.vx = -this.speed;
        } else {
            this.vx = 0;
        }

        if (input.isActionActive('JUMP') && this.isGrounded) {
            this.vy = this.jumpForce;
            this.isGrounded = false;
        }
    }
}