import { Entity } from './Entity';
import { Animation } from '../renderer/Animation';

/**
 * Represents a playable character (Mario, Luigi, etc.).
 * Handles momentum-based movement, variable-height jumping, power states, and i-frames.
 *
 * @extends Entity
 */
export class Player extends Entity {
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
        this.jumpForce = config.jumpForce ?? -780;
        this.jumpCutMultiplier = config.jumpCutMultiplier ?? 0.5;

        /** @type {boolean} Tracks JUMP state from previous frame for edge detection */
        this.wasJumpPressed = false;

        /** @type {'SMALL' | 'BIG'} Current power-up state */
        this.powerState = 'SMALL';

        /** @type {number} Remaining invulnerability time in seconds */
        this.invulnerabilityTimer = 0;

        this.facingLeft = false;
        this.walkAnim = new Animation(['mario_walk_1', 'mario_walk_2'], 0.12, true);

        /** @type {boolean} */
        this.hasFire = false;

        /** @type {number} Remaining Starman invincibility time in seconds */
        this.starTimer = 0;

        /** @type {boolean} True when holding DOWN while grounded */
        this.isCrouching = false;

    }

    /** @returns {boolean} */
    get isBig() {
        return this.powerState === 'BIG';
    }

    /** @returns {boolean} */
    get isInvulnerable() {
        return this.invulnerabilityTimer > 0;
    }

    /**
     * Grows the player from SMALL (32x32) to BIG (32x64), shifting Y up so feet stay grounded.
     */
    grow() {
        if (this.isBig) return;
        this.powerState = 'BIG';
        this.y -= 32;
        this.height = 64;
    }

    /**
     * Shrinks the player from BIG (32x64) to SMALL (32x32) and grants brief i-frames.
     *
     * @param {number} [iFrameDuration=2.0] - Invulnerability duration in seconds.
     */
    shrink(iFrameDuration = 2.0) {
        if (!this.isBig) return;
        this.powerState = 'SMALL';
        this.y += 32;
        this.height = 32;
        this.invulnerabilityTimer = iFrameDuration;
        this.hasFire = false;
    }

    /**
     * Grants Fire Mario power (also grows the player if currently Small).
     */
    grantFire() {
        if (!this.isBig) {
            this.grow();
        }
        this.hasFire = true;
    }

    /**
     * Resets player to SMALL state at a given spawn point.
     *
     * @param {number} x
     * @param {number} y
     */
    respawn(x, y) {
        this.powerState = 'SMALL';
        this.height = 32;
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.invulnerabilityTimer = 0;
        this.hasFire = false;
        this.starTimer = 0;
        this.isCrouching = false;
    }

    get isStarPowered() {
        return this.starTimer > 0;
    }

    grantStar(duration = 10) {
        this.starTimer = duration;
    }

    /**
     * Ticks down active timers (such as invulnerability frames).
     *
     * @param {number} dt - Delta time in seconds.
     */
    updateTimers(dt) {
        if (this.invulnerabilityTimer > 0) {
            this.invulnerabilityTimer = Math.max(0, this.invulnerabilityTimer - dt);
        }

        if (this.starTimer > 0) {
            this.starTimer = Math.max(0, this.starTimer - dt);
        }
    }

    /**
     * Reads input and updates the player's horizontal momentum and jump velocity.
     *
     * @param {import('../input/InputHandler').InputHandler} input
     * @param {number} dt - Delta time in seconds.
     */
    handleInput(input, dt) {
        this.isCrouching = input.isActionActive('DOWN') && this.isGrounded;

        const moveRight = input.isActionActive('RIGHT');
        const moveLeft = input.isActionActive('LEFT');

        if (!this.isCrouching && moveRight && !moveLeft) {
            this.vx = Math.min(this.vx + this.acceleration * dt, this.maxSpeed);
            this.facingLeft = false;
        } else if (!this.isCrouching && moveLeft && !moveRight) {
            this.vx = Math.max(this.vx - this.acceleration * dt, -this.maxSpeed);
            this.facingLeft = true;
        } else {
            if (this.vx > 0) {
                this.vx = Math.max(0, this.vx - this.friction * dt);
            } else if (this.vx < 0) {
                this.vx = Math.min(0, this.vx + this.friction * dt);
            }
        }

        if (this.isGrounded && !this.isCrouching && Math.abs(this.vx) > 10) {
            this.walkAnim.update(dt);
        } else {
            this.walkAnim.reset();
        }

        const isJumpPressed = input.isActionActive('JUMP');
        let didJump = false;

        if (isJumpPressed && !this.wasJumpPressed && this.isGrounded) {
            this.vy = this.jumpForce;
            this.isGrounded = false;
            didJump = true;
        }

        if (!isJumpPressed && this.wasJumpPressed && this.vy < 0) {
            this.vy *= this.jumpCutMultiplier;
        }

        this.wasJumpPressed = isJumpPressed;
        return didJump;
    }

    /**
     * Renders the player hitbox, blinking rapidly while invulnerable.
     *
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx, spriteSheet = null) {
        if (this.isInvulnerable && Math.floor(this.invulnerabilityTimer * 15) % 2 === 0) {
            return;
        }

        if (spriteSheet) {
            let frame = 'mario_idle';
            if (!this.isGrounded) {
                frame = 'mario_jump';
            } else if (this.isCrouching && spriteSheet.has?.('mario_crouch')) {
                frame = 'mario_crouch';
            } else if (!this.isCrouching && Math.abs(this.vx) > 10) {
                frame = this.walkAnim.getCurrentFrame();
            }

            // Squash fallback keeps feet anchored when no dedicated mario_crouch sprite exists
            let drawX = this.x;
            let drawY = this.y;
            let drawW = this.width;
            let drawH = this.height;
            if (this.isCrouching && frame !== 'mario_crouch') {
                drawH = Math.round(this.height * 0.72);
                drawW = Math.round(this.width * 1.12);
                drawX = this.x - (drawW - this.width) / 2;
                drawY = this.y + (this.height - drawH);
            }

            if (this.isStarPowered) {
                const colors = ['#FF3B30', '#FFCC00', '#34C759', '#00C7BE'];
                ctx.save();
                ctx.shadowColor = colors[Math.floor(this.starTimer * 16) % colors.length];
                ctx.shadowBlur = 16;
                spriteSheet.draw(frame, ctx, drawX, drawY, drawW, drawH, this.facingLeft);
                ctx.restore();
                return;
            }

            spriteSheet.draw(frame, ctx, drawX, drawY, drawW, drawH, this.facingLeft);
            return;
        }
        super.render(ctx);
    }
}