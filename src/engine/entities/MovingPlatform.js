import { Entity } from './Entity';

/**
 * Moving platform that oscillates along the X or Y axis.
 */
export class MovingPlatform extends Entity {
    constructor(config = {}) {
        super({
            width: config.width ?? 100,
            height: config.height ?? 20,
            color: config.color ?? '#D2691E',
            ...config,
        });

        this.startX = this.x;
        this.startY = this.y;

        /** @type {'x' | 'y'} */
        this.axis = config.axis ?? 'x';

        /** @type {number} Travel distance in pixels from start position */
        this.range = config.range ?? 120;

        /** @type {number} Speed in pixels per second */
        this.speed = config.speed ?? 60;

        /** @type {number} 1 = forward, -1 = backward */
        this.direction = 1;

        /** @type {number} Frame delta X (used to carry the player) */
        this.dx = 0;

        /** @type {number} Frame delta Y (used to carry the player) */
        this.dy = 0;
    }

    update(dt) {
        const prevX = this.x;
        const prevY = this.y;

        if (this.axis === 'x') {
            this.x += this.direction * this.speed * dt;
            if (this.x >= this.startX + this.range) {
                this.x = this.startX + this.range;
                this.direction = -1;
            } else if (this.x <= this.startX) {
                this.x = this.startX;
                this.direction = 1;
            }
        } else {
            this.y += this.direction * this.speed * dt;
            if (this.y >= this.startY + this.range) {
                this.y = this.startY + this.range;
                this.direction = -1;
            } else if (this.y <= this.startY) {
                this.y = this.startY;
                this.direction = 1;
            }
        }

        this.dx = this.x - prevX;
        this.dy = this.y - prevY;
    }

    render(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Top highlight and border for retro platform look
        ctx.fillStyle = '#F4A460';
        ctx.fillRect(this.x, this.y, this.width, 4);
        ctx.strokeStyle = '#3E2723';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
    }
}