/**
 * Controls frame-based sprite animation timing.
 * Pure logic class—independent of Canvas or DOM so it can be unit-tested headlessly.
 */
export class Animation {
    /**
     * @param {string[]} frames - Ordered list of sprite names in the SpriteSheet.
     * @param {number} [frameDuration=0.12] - Duration of each frame in seconds.
     * @param {boolean} [loop=true] - Whether the animation loops back to frame 0.
     */
    constructor(frames, frameDuration = 0.12, loop = true) {
        this.frames = frames;
        this.frameDuration = frameDuration;
        this.loop = loop;
        this.elapsedTime = 0;
        this.currentFrameIndex = 0;
    }

    /**
     * Advances the animation timer and updates the active frame index.
     *
     * @param {number} dt - Delta time in seconds.
     */
    update(dt) {
        if (this.frames.length <= 1) return;

        this.elapsedTime += dt;
        while (this.elapsedTime >= this.frameDuration) {
            this.elapsedTime -= this.frameDuration;

            if (this.currentFrameIndex < this.frames.length - 1) {
                this.currentFrameIndex += 1;
            } else if (this.loop) {
                this.currentFrameIndex = 0;
            }
        }
    }

    /**
     * Returns the current sprite name to draw.
     *
     * @returns {string}
     */
    getCurrentFrame() {
        return this.frames[this.currentFrameIndex];
    }

    /**
     * Resets the animation back to the first frame.
     */
    reset() {
        this.elapsedTime = 0;
        this.currentFrameIndex = 0;
    }
}