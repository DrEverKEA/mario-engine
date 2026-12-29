/**
 * Renders multi-layer parallax scenery (clouds, hills, bushes) behind the TileMap.
 * Layers with smaller scrollFactors move slower than the foreground camera to create depth.
 */
export class ParallaxBackground {
    /**
     * @param {Array<{ scrollFactor: number, items: Array<{ sprite: string, x: number, y: number, width: number, height: number }> }>} [layers=[]]
     */
    constructor(layers = []) {
        this.layers = layers;
    }

    /**
     * Computes the screen-space X coordinate for a scenery item given the camera X and layer scroll factor.
     *
     * @param {number} worldX
     * @param {number} cameraX
     * @param {number} scrollFactor
     * @returns {number}
     */
    getScreenX(worldX, cameraX, scrollFactor) {
        return Math.round(worldX - cameraX * scrollFactor);
    }

    /**
     * Renders all visible parallax layers in Screen Space (before world camera translation).
     *
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} cameraX - Current camera horizontal offset.
     * @param {number} viewportWidth - Canvas width in pixels (used for off-screen culling).
     * @param {import('./SpriteSheet').SpriteSheet | null} spriteSheet
     */
    render(ctx, cameraX, viewportWidth, spriteSheet = null) {
        if (!spriteSheet) return;

        for (const layer of this.layers) {
            for (const item of layer.items) {
                const screenX = this.getScreenX(item.x, cameraX, layer.scrollFactor);

                // Skip items completely outside the visible viewport
                if (screenX + item.width < 0 || screenX > viewportWidth) {
                    continue;
                }

                if (spriteSheet.has(item.sprite)) {
                    spriteSheet.draw(item.sprite, ctx, screenX, item.y, item.width, item.height);
                }
            }
        }
    }
}