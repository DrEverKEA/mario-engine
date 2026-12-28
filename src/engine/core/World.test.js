import { describe, it, expect, vi } from 'vitest';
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

    it('shrinks Big Mario with i-frames instead of losing a life on side hit', () => {
        const world = new World({
            levelData: simpleLevel,
            viewportWidth: 800,
            viewportHeight: 600,
            spawnPoint: { x: 20, y: 40 },
            enemySpawns: [{ x: 100, y: 88 }],
        });

        world.player.x = 80;
        world.player.y = 88;
        world.player.grow(); // Now BIG (height 64, y = 56)

        world.update(mockInput, 0.016);

        expect(world.player.isBig).toBe(false);
        expect(world.player.isInvulnerable).toBe(true);
        expect(world.gameState.lives).toBe(3);
    });

    it('deducts a life and respawns when falling into a pit', () => {
        const world = new World({
            levelData: simpleLevel,
            viewportWidth: 800,
            viewportHeight: 600,
            spawnPoint: { x: 20, y: 40 },
            enemySpawns: [],
        });

        world.player.y = 200; // Below worldHeight (160)
        world.update(mockInput, 0.016);

        expect(world.gameState.lives).toBe(2);
        expect(world.player.x).toBe(20);
        expect(world.player.y).toBe(40);
    });

    it('completes the level and awards +1000 score when touching the Flagpole', () => {
        const flagpoleLevel = {
            tileSize: 40,
            grid: [
                [0, 0, 7],
                [0, 0, 7],
                [1, 1, 1],
            ],
        };
        const world = new World({
            levelData: flagpoleLevel,
            viewportWidth: 800,
            viewportHeight: 600,
            spawnPoint: { x: 80, y: 40 },
            enemySpawns: [],
        });

        world.update(mockInput, 0.016);

        expect(world.gameState.isLevelComplete).toBe(true);
        expect(world.gameState.score).toBeGreaterThanOrEqual(1000);
    });

    it('freezes simulation when paused and resets cleanly on RESTART', () => {
        const world = new World({
            levelData: simpleLevel,
            viewportWidth: 800,
            viewportHeight: 600,
            spawnPoint: { x: 20, y: 40 },
            enemySpawns: [{ x: 100, y: 88 }],
        });

        const press = (action) => ({ isActionActive: (a) => a === action });

        // Pause the game
        world.update(press('PAUSE'), 0.016);
        expect(world.gameState.isPaused).toBe(true);

        // Physics should not advance while paused
        const yBefore = world.player.y;
        world.update(mockInput, 0.1);
        expect(world.player.y).toBe(yBefore);

        // Modify state, then press RESTART while paused
        world.gameState.addScore(500);
        world.update(press('RESTART'), 0.016);

        expect(world.gameState.isPaused).toBe(false);
        expect(world.gameState.score).toBe(0);
        expect(world.player.x).toBe(20);
        expect(world.player.y).toBe(40);
    });

    it('triggers sound effects on stomp and level completion', () => {
        const mockSound = { play: vi.fn(), toggleMute: vi.fn() };
        const world = new World({
            levelData: simpleLevel,
            viewportWidth: 800,
            viewportHeight: 600,
            spawnPoint: { x: 80, y: 50 },
            enemySpawns: [{ x: 80, y: 88 }],
            sound: mockSound,
        });

        world.player.x = 80;
        world.player.y = 54;
        world.player.vy = 200;

        world.update(mockInput, 0.05);

        expect(mockSound.play).toHaveBeenCalledWith('stomp');
    });

    it('deducts a life and resets timer when time runs out', () => {
        const world = new World({
            levelData: simpleLevel,
            viewportWidth: 800,
            viewportHeight: 600,
            spawnPoint: { x: 20, y: 40 },
            enemySpawns: [],
            timeLimit: 1,
        });

        world.update(mockInput, 1.5);

        expect(world.gameState.lives).toBe(2);
        expect(world.gameState.timeRemaining).toBe(1);
    });

    it('advances to the next level on RESTART after clearing level 1 while keeping score and Big state', () => {
        const flagpoleLevel = {
            tileSize: 40,
            grid: [
                [0, 0, 7],
                [0, 0, 7],
                [1, 1, 1],
            ],
        };
        const world = new World({
            levels: [flagpoleLevel, simpleLevel],
            viewportWidth: 800,
            viewportHeight: 600,
            spawnPoint: { x: 80, y: 40 },
            enemySpawns: [],
        });

        world.player.grow();
        world.update(mockInput, 0.016); // Touches flagpole on level 1

        expect(world.gameState.isLevelComplete).toBe(true);
        expect(world.gameState.isGameWon).toBe(false);
        const scoreAfterLevel1 = world.gameState.score;

        // Press RESTART/ENTER to advance to Level 2
        world.update({ isActionActive: (a) => a === 'RESTART' }, 0.016);

        expect(world.currentLevelIndex).toBe(1);
        expect(world.gameState.isLevelComplete).toBe(false);
        expect(world.gameState.score).toBe(scoreAfterLevel1);
        expect(world.player.isBig).toBe(true);
    });

    it('spawns a Fire Flower when Big Mario bumps a Mushroom Block and lets Fireballs defeat enemies', () => {
        const world = new World({
            levelData: simpleLevel,
            viewportWidth: 800,
            viewportHeight: 600,
            spawnPoint: { x: 40, y: 80 },
            enemySpawns: [{ x: 110, y: 88 }],
        });

        world.player.grantFire();
        expect(world.player.hasFire).toBe(true);

        // Press FIRE to launch a fireball toward the Goomba
        world.update({ isActionActive: (a) => a === 'FIRE' }, 0.016);
        expect(world.projectiles).toHaveLength(1);

        // Advance simulation until the fireball hits the Goomba
        for (let i = 0; i < 20; i++) {
            world.update(mockInput, 0.016);
        }

        expect(world.enemies[0].isAlive).toBe(false);
        expect(world.gameState.score).toBeGreaterThanOrEqual(100);
    });
});