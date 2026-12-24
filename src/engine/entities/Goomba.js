import { Entity } from './Entity';

/**
 * Basic patrolling enemy (SMB1 Goomba).
 * Walks horizontally, reverses on wall/pipe collisions, and can be stomped from above.
 *
 * @extends Entity
 */
export class Goomba extends Entity {
  /**
   * @param {Object} [config={}]
   * @param {number} [config.x=400] - Starting X position (px).
   * @param {number} [config.y=480] - Starting Y position (px).
   * @param {number} [config.width=32] - Hitbox width (px).
   * @param {number} [config.height=32] - Hitbox height (px).
   * @param {string} [config.color='#6B3E26'] - Debug hitbox color (dark brown).
   * @param {number} [config.speed=80] - Horizontal patrol speed (px/sec).
   * @param {number} [config.direction=-1] - Initial walking direction (-1 = left, 1 = right).
   */
  constructor(config = {}) {
    super({
      x: config.x ?? 400,
      y: config.y ?? 480,
      width: config.width ?? 32,
      height: config.height ?? 32,
      color: config.color ?? '#6B3E26',
    });

    this.speed = config.speed ?? 80;
    this.direction = config.direction ?? -1;
  }

  /**
   * Applies the Goomba's current patrol velocity each frame.
   */
  update() {
    if (!this.isAlive) return;
    this.vx = this.direction * this.speed;
  }

  /**
   * Flips horizontal walking direction (called when hitting a wall or pipe).
   */
  reverseDirection() {
    this.direction *= -1;
    this.vx = this.direction * this.speed;
  }

  /**
   * Marks the Goomba as defeated (stomped by player or bumped from below).
   */
  defeat() {
    this.isAlive = false;
    this.vx = 0;
  }
}