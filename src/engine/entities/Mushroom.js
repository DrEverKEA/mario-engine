import { Entity } from './Entity';

/**
 * Super Mushroom power-up.
 * Emerges from a Mushroom Block, slides horizontally, and reverses on walls.
 *
 * @extends Entity
 */
export class Mushroom extends Entity {
    /**
     * @param {Object} [config={}]
     * @param {number} [config.x=0] - Starting X position (px).
     * @param {number} [config.y=0] - Starting Y position (px).
     * @param {number} [config.width=32] - Hitbox width (px).
     * @param {number} [config.height=32] - Hitbox height (px).
     * @param {string} [config.color='#E52521'] - Debug hitbox color (bright mushroom red).
     * @param {number} [config.speed=100] - Horizontal slide speed (px/sec).
     * @param {number} [config.direction=1] - Initial slide direction (1 = right, -1 = left).
     */
    constructor(config = {}) {
        super({
            x: config.x ?? 0,
            y: config.y ?? 0,
            width: config.width ?? 32,
            height: config.height ?? 32,
            color: config.color ?? '#FF6B00',
        });

        this.speed = config.speed ?? 100;
        this.direction = config.direction ?? 1;
    }

    /**
     * Applies horizontal sliding velocity each frame.
     */
    update() {
        if (!this.isAlive) return;
        this.vx = this.direction * this.speed;
    }

    render(ctx, spriteSheet = null) {
        if (!this.isAlive) return;
        if (spriteSheet) {
            spriteSheet.draw('mushroom', ctx, this.x, this.y, this.width, this.height);
            return;
        }
        ctx.fillStyle = '#E52521';
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }

    /**
     * Reverses horizontal direction when hitting a wall or pipe.
     */
    reverseDirection() {
        this.direction *= -1;
        this.vx = this.direction * this.speed;
    }

    /**
     * Marks the mushroom as collected.
     */
    collect() {
        this.isAlive = false;
        this.vx = 0;
    }
}