import { Entity } from './Entity';

/**
 * Represents a playable character (Mario, Luigi, etc.).
 * Handles momentum-based horizontal movement and variable-height jumping.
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
     * @param {number} [config.maxSpeed=280] - Top horizontal run speed (px/sec).
     * @param {number} [config.acceleration=1400] - Horizontal acceleration (px/sec²).
     * @param {number} [config.friction=1200] - Deceleration when no directional key is held (px/sec²).
     * @param {number} [config.jumpForce=-640] - Initial upward velocity on jump (px/sec).
     * @param {number} [config.jumpCutMultiplier=0.5] - Velocity multiplier applied when releasing JUMP mid-air.
     */
    constructor(config = {}) {
        super({
            x: config.x ?? 50,
            y: config.y ?? 100,
            width: config.width ?? 32,
            height: config.height ?? 32,
            color: config.color ?? 'red',
        });

        this.maxSpeed = config.maxSpeed ?? 280;
        this.acceleration = config.acceleration ?? 1400;
        this.friction = config.friction ?? 1200;
        this.jumpForce = config.jumpForce ?? -640;
        this.jumpCutMultiplier = config.jumpCutMultiplier ?? 0.5;

        /** @type {boolean} Tracks JUMP state from the previous frame for edge detection */
        this.wasJumpPressed = false;
    }

    /**
     * Reads input and updates the player's horizontal momentum and jump velocity.
     *
     * @param {import('../input/InputHandler').InputHandler} input - The active input handler.
     * @param {number} dt - Delta time in seconds.
     */
    handleInput(input, dt) {
        // 1. Horizontal acceleration & friction
        if (input.isActionActive('RIGHT')) {
            this.vx = Math.min(this.vx + this.acceleration * dt, this.maxSpeed);
        } else if (input.isActionActive('LEFT')) {
            this.vx = Math.max(this.vx - this.acceleration * dt, -this.maxSpeed);
        } else {
            // Apply friction toward 0 without overshooting past 0
            if (this.vx > 0) {
                this.vx = Math.max(0, this.vx - this.friction * dt);
            } else if (this.vx < 0) {
                this.vx = Math.min(0, this.vx + this.friction * dt);
            }
        }

        // 2. Variable-height jump with rising/falling edge detection
        const isJumpPressed = input.isActionActive('JUMP');

        // Rising edge: JUMP was just pressed this frame while standing on ground
        if (isJumpPressed && !this.wasJumpPressed && this.isGrounded) {
            this.vy = this.jumpForce;
            this.isGrounded = false;
        }

        // Falling edge: JUMP was released while still moving upward -> cut jump short
        if (!isJumpPressed && this.wasJumpPressed && this.vy < 0) {
            this.vy *= this.jumpCutMultiplier;
        }

        this.wasJumpPressed = isJumpPressed;
    }
}