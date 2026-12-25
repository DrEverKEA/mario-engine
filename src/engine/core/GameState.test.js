import { describe, it, expect } from 'vitest';
import { GameState } from './GameState';

describe('GameState', () => {
    it('adds coins and awards +200 score per coin', () => {
        const state = new GameState({ lives: 3 });
        state.addCoin();

        expect(state.coins).toBe(1);
        expect(state.score).toBe(200);
    });

    it('grants an extra life (1-UP) and resets coins at 100 coins', () => {
        const state = new GameState({ lives: 3 });
        state.coins = 99;
        state.addCoin();

        expect(state.coins).toBe(0);
        expect(state.lives).toBe(4);
    });

    it('triggers Game Over when lives reach 0', () => {
        const state = new GameState({ lives: 1 });
        state.loseLife();

        expect(state.lives).toBe(0);
        expect(state.isGameOver).toBe(true);
    });

    it('toggles pause only while actively playing', () => {
        const state = new GameState({ lives: 1 });
        state.togglePause();
        expect(state.isPaused).toBe(true);

        state.togglePause();
        expect(state.isPaused).toBe(false);

        // Cannot pause after Game Over
        state.loseLife();
        state.togglePause();
        expect(state.isPaused).toBe(false);
    });

    it('counts down timeRemaining and returns true when time runs out', () => {
        const state = new GameState({ timeLimit: 10 });
        expect(state.tickTimer(4)).toBe(false);
        expect(state.timeRemaining).toBe(6);

        expect(state.tickTimer(6)).toBe(true);
        expect(state.timeRemaining).toBe(0);
    });
});