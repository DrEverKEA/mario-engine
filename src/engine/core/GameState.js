/**
 * Tracks core gameplay progression: score, coins, lives, and Game Over state.
 */
export class GameState {
    /**
     * @param {Object} [config={}]
     * @param {number} [config.lives=3] - Starting number of lives.
     */
    constructor(config = {}) {
        this.initialLives = config.lives ?? 3;
        this.reset();
    }

    /**
     * Resets all stats back to a fresh game.
     */
    reset() {
        /** @type {number} */
        this.score = 0;

        /** @type {number} */
        this.coins = 0;

        /** @type {number} */
        this.lives = this.initialLives;

        /** @type {boolean} */
        this.isGameOver = false;

        /** @type {boolean} */
        this.isLevelComplete = false;

        /** @type {boolean} */
        this.isPaused = false;
    }

    /**
     * Toggles the paused state (ignored if the game is already over or won).
     */
    togglePause() {
        if (this.isGameOver || this.isLevelComplete) return;
        this.isPaused = !this.isPaused;
    }

    /**
     * Marks the current level as cleared and awards a completion bonus.
     */
    completeLevel() {
        if (this.isLevelComplete || this.isGameOver) return;
        this.isLevelComplete = true;
        this.addScore(1000);
    }

    /**
     * Adds points to the current score.
     *
     * @param {number} points
     */
    addScore(points) {
        this.score += points;
    }

    /**
     * Collects a coin (+200 points). Every 100 coins grants an extra life (1-UP).
     */
    addCoin() {
        this.coins += 1;
        this.addScore(200);

        if (this.coins >= 100) {
            this.coins -= 100;
            this.lives += 1;
        }
    }

    /**
     * Deducts one life and triggers Game Over when lives reach 0.
     */
    loseLife() {
        if (this.isGameOver) return;
        this.lives = Math.max(0, this.lives - 1);
        if (this.lives === 0) {
            this.isGameOver = true;
        }
    }
}