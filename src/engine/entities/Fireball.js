import { Entity } from './Entity';

/**
 * Bouncing projectile fired by Fire Mario.
 */
export class Fireball extends Entity {
    /**
     * @param {Object} [config={}]
     * @param {number} [config.direction=1] - 1 for right, -1 for left.
     */
    constructor(config = {}) {
        super({
            width: 14,
            height: 14,
            color: '#FF9800',
            ...config,
        });

        /** @type {number} */
        this.direction = config.direction ?? 1;

        /** @type {number} */
        this.speed = config.speed ?? 420;

        /** @type {number} */
        this.bounceForce = config.bounceForce ?? -320;

        /** @type {number} Remaining lifetime in seconds */
        this.life = config.life ?? 2.5;

        /** @type {boolean} */
        this.isAlive = true;
    }

    /**
     * Advances horizontal velocity and lifetime timer.
     *
     * @param {number} dt - Delta time in seconds.
     */
    update(dt) {
        if (!this.isAlive) return;
        this.vx = this.direction * this.speed;
        this.life -= dt;
        if (this.life <= 0) {
            this.destroy();
        }
    }

    /**
     * Rebounds upward when hitting the top of a solid tile.
     */
    bounce() {
        this.vy = this.bounceForce;
    }

    /**
     * Marks the fireball for removal (on wall impact, enemy hit, or expiration).
     */
    destroy() {
        this.isAlive = false;
    }

    render(ctx, spriteSheet = null) {
        if (!this.isAlive) return;
        if (spriteSheet && spriteSheet.has('fireball')) {
            spriteSheet.draw('fireball', ctx, this.x, this.y, this.width, this.height);
            return;
        }
        super.render(ctx);
    }
}