import { Entity } from './Entity';

/**
 * Bouncing invincibility power-up spawned from Star Blocks.
 */
export class Starman extends Entity {
    constructor(config = {}) {
        super({
            width: 28,
            height: 28,
            color: '#FBD000',
            ...config,
        });

        /** @type {string} */
        this.type = 'starman';

        /** @type {number} */
        this.direction = config.direction ?? 1;

        /** @type {number} */
        this.speed = config.speed ?? 140;

        /** @type {number} */
        this.bounceForce = config.bounceForce ?? -460;

        /** @type {boolean} */
        this.isAlive = true;
    }

    update() {
        if (!this.isAlive) return;
        this.vx = this.direction * this.speed;
    }

    bounce() {
        this.vy = this.bounceForce;
    }

    reverseDirection() {
        this.direction *= -1;
    }

    collect() {
        this.isAlive = false;
    }

    render(ctx, spriteSheet = null) {
        if (!this.isAlive) return;
        if (spriteSheet && spriteSheet.has('starman')) {
            spriteSheet.draw('starman', ctx, this.x, this.y, this.width, this.height);
            return;
        }
        super.render(ctx);
    }
}