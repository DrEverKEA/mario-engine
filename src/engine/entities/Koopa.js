import { Entity } from './Entity';
import { Animation } from '../renderer/Animation';

/**
 * Multi-state enemy AI: walks like a Goomba, retreats into a stationary shell
 * when stomped, and slides rapidly to chain-defeat other enemies when kicked.
 */
export class Koopa extends Entity {
    constructor(config = {}) {
        super({
            width: 32,
            height: 44,
            color: '#43B047',
            ...config,
        });

        /** @type {boolean} */
        this.isAlive = true;

        /** @type {'walking' | 'shell_idle' | 'shell_sliding'} */
        this.state = 'walking';

        /** @type {number} -1 for left, 1 for right */
        this.direction = config.direction ?? -1;

        /** @type {number} */
        this.walkSpeed = config.walkSpeed ?? 65;

        /** @type {number} */
        this.shellSpeed = config.shellSpeed ?? 380;

        this.walkAnim = new Animation(['koopa_walk_1', 'koopa_walk_2'], 0.2, true);
    }

    /**
     * Updates velocity and animation based on the current AI state.
     *
     * @param {number} [dt=0]
     */
    update(dt = 0) {
        if (!this.isAlive) return;

        if (this.state === 'walking') {
            this.vx = this.direction * this.walkSpeed;
            this.walkAnim.update(dt);
        } else if (this.state === 'shell_idle') {
            this.vx = 0;
        } else if (this.state === 'shell_sliding') {
            this.vx = this.direction * this.shellSpeed;
        }
    }

    /**
     * Reverses horizontal movement direction (used on wall/pipe collisions).
     */
    reverseDirection() {
        this.direction *= -1;
    }

    /**
     * Transitions into a stationary shell (called when stomped).
     */
    enterShell() {
        if (this.state === 'walking') {
            this.y += this.height - 32;
            this.height = 32;
        }
        this.state = 'shell_idle';
        this.vx = 0;
    }

    /**
     * Launches the stationary shell in the given direction (-1 or 1).
     *
     * @param {number} direction
     */
    kick(direction) {
        this.direction = direction >= 0 ? 1 : -1;
        this.state = 'shell_sliding';
        this.vx = this.direction * this.shellSpeed;
    }

    /**
     * Permanently defeats the Koopa (e.g., via Fireball, tile bump, or another sliding shell).
     */
    defeat() {
        this.isAlive = false;
    }

    render(ctx, spriteSheet = null) {
        if (!this.isAlive) return;

        if (spriteSheet) {
            const isShell = this.state !== 'walking';
            const frame = isShell ? 'koopa_shell' : this.walkAnim.getCurrentFrame();
            if (spriteSheet.has(frame)) {
                spriteSheet.draw(
                    frame,
                    ctx,
                    this.x,
                    this.y,
                    this.width,
                    this.height,
                    !isShell && this.direction < 0
                );
                return;
            }
        }

        super.render(ctx);
    }
}