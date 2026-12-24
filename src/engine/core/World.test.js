import { describe, it, expect } from 'vitest';
import { World } from './World';

const mockInput = { isActionActive: () => false };

const simpleLevel = {
    tileSize: 40,
    grid: [
        [0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0],
        [1, 1, 1, 1, 1, 1],
    ],
};

describe('World', () => {
    it('defeats a Goomba, bounces the player, and awards +100 score on stomp', () => {
        const world = new World({
            levelData: simpleLevel,
            viewportWidth: 800,
            viewportHeight: 600,
            spawnPoint: { x: 80, y: 50 },
            enemySpawns: [{ x: 80, y: 88 }],
        });

        // Position player directly above Goomba and falling downward
        world.player.x = 80;
        world.player.y = 54;
        world.player.vy = 200;

        world.update(mockInput, 0.05);

        expect(world.enemies[0].isAlive).toBe(false);
        expect(world.player.vy).toBe(-420);
        expect(world.gameState.score).toBe(100);
    });

    it('deducts a life and respawns the player on a side hit', () => {
        const world = new World({
            levelData: simpleLevel,
            viewportWidth: 800,
            viewportHeight: 600,
            spawnPoint: { x: 20, y: 40 },
            enemySpawns: [{ x: 100, y: 88 }],
        });

        // Position player right next to Goomba at the same ground level
        world.player.x = 80;
        world.player.y = 88;
        world.player.vy = 0;

        world.update(mockInput, 0.016);

        expect(world.gameState.lives).toBe(2);
        expect(world.player.x).toBe(20);
        expect(world.player.y).toBe(40);
    });
});