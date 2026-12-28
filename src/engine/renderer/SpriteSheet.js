/**
 * Manages named sprite regions on an image or offscreen canvas atlas,
 * with built-in horizontal flip support for left/right facing characters.
 */
export class SpriteSheet {
    /**
     * @param {HTMLImageElement | HTMLCanvasElement} image - Source atlas image or canvas.
     */
    constructor(image) {
        this.image = image;

        /** @type {Map<string, { x: number, y: number, width: number, height: number }>} */
        this.sprites = new Map();
    }

    /**
     * Registers a named sprite region on the atlas.
     *
     * @param {string} name - Unique sprite identifier (e.g., 'mario_walk_1').
     * @param {number} x - Source X in pixels.
     * @param {number} y - Source Y in pixels.
     * @param {number} width - Source width in pixels.
     * @param {number} height - Source height in pixels.
     */
    define(name, x, y, width, height) {
        this.sprites.set(name, { x, y, width, height });
    }

    /**
     * Checks whether a sprite name has been registered.
     *
     * @param {string} name
     * @returns {boolean}
     */
    has(name) {
        return this.sprites.has(name);
    }

    /**
     * Draws a registered sprite to the Canvas context, optionally flipped horizontally.
     *
     * @param {string} name - Registered sprite name.
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} x - Destination X (px).
     * @param {number} y - Destination Y (px).
     * @param {number} width - Destination width (px).
     * @param {number} height - Destination height (px).
     * @param {boolean} [flipX=false] - True to mirror horizontally (facing left).
     */
    draw(name, ctx, x, y, width, height, flipX = false) {
        const region = this.sprites.get(name);
        if (!region || !this.image) return;

        ctx.save();
        ctx.imageSmoothingEnabled = false;

        if (flipX) {
            ctx.translate(Math.round(x + width), Math.round(y));
            ctx.scale(-1, 1);
            ctx.drawImage(
                this.image,
                region.x,
                region.y,
                region.width,
                region.height,
                0,
                0,
                width,
                height
            );
        } else {
            ctx.drawImage(
                this.image,
                region.x,
                region.y,
                region.width,
                region.height,
                Math.round(x),
                Math.round(y),
                width,
                height
            );
        }

        ctx.restore();
    }
}