/**
 * Tracks core gameplay progression: score, coins, lives, timer, and win/loss states.
 */
export class GameState {
    /**
     * @param {Object} [config={}]
     * @param {number} [config.lives=3] - Starting number of lives.
     * @param {number} [config.timeLimit=400] - Level countdown duration in seconds.
     */
    constructor(config = {}) {
        this.initialLives = config.lives ?? 3;
        this.timeLimit = config.timeLimit ?? 400;
        this.showTitleScreen = config.showTitleScreen ?? false;
        this.isTitleScreen = this.showTitleScreen;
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

        /** @type {number} */
        this.timeRemaining = this.timeLimit;

        /** @type {boolean} */
        this.isGameOver = false;

        /** @type {boolean} */
        this.isLevelComplete = false;

        /** @type {boolean} */
        this.isGameWon = false;

        /** @type {boolean} */
        this.isPaused = false;

        /** @type {boolean} */
        this.isTitleScreen = false;
    }

    /**
     * Resets only the level timer (used on respawn or advancing to the next level).
     */
    resetTimer() {
        this.timeRemaining = this.timeLimit;
    }

    /**
     * Advances the level countdown timer.
     *
     * @param {number} dt - Delta time in seconds.
     * @returns {boolean} True on the exact frame the timer hits 0.
     */
    tickTimer(dt) {
        if (this.timeRemaining <= 0) return false;
        this.timeRemaining = Math.max(0, this.timeRemaining - dt);
        return this.timeRemaining === 0;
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

    /**
     * Toggles the paused state (ignored if the game is already over or won).
     */
    togglePause() {
        if (this.isGameOver || this.isLevelComplete || this.isGameWon) return;
        this.isPaused = !this.isPaused;
    }

    /**
     * Marks the current level as cleared, awarding a base +1000 bonus plus
     * 10 points per remaining second.
     *
     * @param {boolean} [isFinalLevel=false] - True if this was the last level in the queue.
     */
    completeLevel(isFinalLevel = false) {
        if (this.isLevelComplete || this.isGameOver) return;
        this.isLevelComplete = true;
        this.isGameWon = isFinalLevel;
        const timeBonus = Math.floor(this.timeRemaining) * 10;
        this.addScore(1000 + timeBonus);
    }

    startGame() {
        this.isTitleScreen = false;
    }
}