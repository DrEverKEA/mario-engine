import { Entity } from './Entity';

/**
 * Stationary power-up that grants the Player the ability to shoot Fireballs.
 */
export class FireFlower extends Entity {
    constructor(config = {}) {
        super({
            width: 32,
            height: 32,
            color: '#FF5722',
            ...config,
        });

        /** @type {boolean} */
        this.isAlive = true;

        /** @type {'fireFlower'} */
        this.type = 'fireFlower';
    }

    /**
     * Stationary power-up (no horizontal movement).
     */
    update() {
        this.vx = 0;
    }

    /**
     * No-op for wall collisions since FireFlower does not move.
     */
    reverseDirection() { }

    /**
     * Marks the Fire Flower as collected.
     */
    collect() {
        this.isAlive = false;
    }

    render(ctx, spriteSheet = null) {
        if (!this.isAlive) return;
        if (spriteSheet && spriteSheet.has('fire_flower')) {
            spriteSheet.draw('fire_flower', ctx, this.x, this.y, this.width, this.height);
            return;
        }
        super.render(ctx);
    }
}