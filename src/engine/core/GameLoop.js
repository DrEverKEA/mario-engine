/**
 * Manages the core requestAnimationFrame loop and calculates Delta Time (dt)
 * so game physics run at a consistent speed regardless of monitor refresh rate.
 */
export class GameLoop {
    /**
     * @param {function(number): void} updateFn - Called every frame with delta time (in seconds) to update physics/logic.
     * @param {function(): void} renderFn - Called every frame to draw the current state to the canvas.
     */
    constructor(updateFn, renderFn) {
        this.update = updateFn;
        this.render = renderFn;

        /** @type {number|null} ID returned by requestAnimationFrame for cancellation */
        this.rafId = null;

        /** @type {number} Timestamp of the previous frame in milliseconds */
        this.lastTime = 0;

        /** @type {boolean} Tracks whether the loop is currently active */
        this.isRunning = false;
    }

    /**
     * Starts the game loop.
     */
    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.lastTime = performance.now();
        this.rafId = requestAnimationFrame(this._tick);
    }

    /**
     * Stops the game loop and prevents memory leaks.
     */
    stop() {
        this.isRunning = false;
        if (this.rafId !== null) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }

    /**
     * Internal frame callback. Uses an arrow function so `this` always refers
     * to the GameLoop instance.
     *
     * @param {number} currentTime - High-resolution timestamp provided by requestAnimationFrame.
     * @private
     */
    _tick = (currentTime) => {
        if (!this.isRunning) return;

        // Convert milliseconds to seconds (e.g., ~0.0166s for 60FPS)
        let dt = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;

        // Cap delta time at 0.1s so if the user switches browser tabs,
        // Mario doesn't teleport through walls when they come back.
        if (dt > 0.1) dt = 0.1;

        this.update(dt);
        this.render();

        this.rafId = requestAnimationFrame(this._tick);
    };
}