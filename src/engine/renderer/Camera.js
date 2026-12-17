/**
 * Tracks a viewport window over a larger 2D game world.
 * Handles target following, world boundary clamping, and optional SMB1-style one-way scrolling.
 */
export class Camera {
    /**
     * @param {Object} config - Camera dimensions and world bounds.
     * @param {number} config.viewportWidth - Canvas logical width (px).
     * @param {number} config.viewportHeight - Canvas logical height (px).
     * @param {number} config.worldWidth - Total width of the current level (px).
     * @param {number} config.worldHeight - Total height of the current level (px).
     * @param {boolean} [config.allowScrollBack=true] - If false, camera cannot scroll left (SMB1 behavior).
     */
    constructor(config) {
        this.viewportWidth = config.viewportWidth;
        this.viewportHeight = config.viewportHeight;
        this.worldWidth = config.worldWidth;
        this.worldHeight = config.worldHeight;
        this.allowScrollBack = config.allowScrollBack ?? true;

        /** @type {number} Current horizontal camera offset in World Space (px) */
        this.x = 0;

        /** @type {number} Current vertical camera offset in World Space (px) */
        this.y = 0;
    }

    /**
     * Centers the camera on a target entity while clamping within world boundaries.
     *
     * @param {{ x: number, y: number, width: number, height: number }} target - The entity to follow (usually Player).
     */
    follow(target) {
        // Desired X puts the center of the target in the horizontal center of the viewport
        const desiredX = target.x + target.width / 2 - this.viewportWidth / 2;
        const maxX = Math.max(0, this.worldWidth - this.viewportWidth);

        // Clamp between 0 (or current this.x if one-way scrolling) and maxX
        const minX = this.allowScrollBack ? 0 : this.x;
        this.x = Math.max(minX, Math.min(desiredX, maxX));

        // Vertical clamping (keeps y = 0 for single-screen-height levels)
        const desiredY = target.y + target.height / 2 - this.viewportHeight / 2;
        const maxY = Math.max(0, this.worldHeight - this.viewportHeight);
        this.y = Math.max(0, Math.min(desiredY, maxY));
    }
}