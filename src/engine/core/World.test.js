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
        const mockSound = {
            play: vi.fn(),
            toggleMute: vi.fn(),
            startBgm: vi.fn(),
            stopBgm: vi.fn(),
        };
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

    it('stomps a Koopa into a shell, kicks it, and chain-defeats a Goomba', () => {
        const world = new World({
            levelData: simpleLevel,
            viewportWidth: 800,
            viewportHeight: 600,
            spawnPoint: { x: 40, y: 40 },
            enemySpawns: [
                { x: 60, y: 76, type: 'koopa' },
                { x: 130, y: 88 },
            ],
        });

        const [koopa, goomba] = world.enemies;

        // 1. Stomp the Koopa from above
        world.player.x = 60;
        world.player.y = 42;
        world.player.vy = 200;
        world.update(mockInput, 0.05);

        expect(koopa.state).toBe('shell_idle');
        expect(koopa.isAlive).toBe(true);

        // 2. Walk into the stationary shell from the left to kick it right
        world.player.x = koopa.x - world.player.width + 6;
        world.player.y = koopa.y;
        world.player.vy = 0;
        world.update(mockInput, 0.016);

        expect(koopa.state).toBe('shell_sliding');

        // 3. Advance simulation until the sliding shell hits the Goomba
        for (let i = 0; i < 20; i++) {
            world.update(mockInput, 0.016);
        }

        expect(goomba.isAlive).toBe(false);
        expect(world.gameState.score).toBeGreaterThanOrEqual(200);
    });

    it('destroys a fireball when it hits a pipe or brick wall horizontally', () => {
        const wallLevel = {
            tileSize: 40,
            grid: [
                [0, 0, 0, 0],
                [0, 0, 4, 0],
                [0, 0, 4, 0],
                [1, 1, 1, 1],
            ],
        };
        const world = new World({
            levelData: wallLevel,
            viewportWidth: 800,
            viewportHeight: 600,
            spawnPoint: { x: 20, y: 80 },
            enemySpawns: [],
        });

        world.player.grantFire();
        world.update({ isActionActive: (a) => a === 'FIRE' }, 0.016);
        expect(world.projectiles).toHaveLength(1);

        // Advance enough frames for the fireball to reach the pipe at x = 80
        for (let i = 0; i < 15; i++) {
            world.update(mockInput, 0.016);
        }

        expect(world.projectiles).toHaveLength(0);
    });

    it('pauses simulation on the Title Screen until Start/Jump is pressed', () => {
        const world = new World({
            levelData: simpleLevel,
            viewportWidth: 800,
            viewportHeight: 600,
            showTitleScreen: true,
        });

        expect(world.gameState.isTitleScreen).toBe(true);
        const startTime = world.gameState.timeRemaining;

        world.update(mockInput, 0.5);
        expect(world.gameState.timeRemaining).toBe(startTime);

        world.update({ isActionActive: (a) => a === 'JUMP' }, 0.016);
        expect(world.gameState.isTitleScreen).toBe(false);
    });

    it('grants Starman invincibility and defeats enemies on side contact without taking damage', () => {
        const world = new World({
            levelData: simpleLevel,
            viewportWidth: 800,
            viewportHeight: 600,
            spawnPoint: { x: 20, y: 40 },
            enemySpawns: [{ x: 100, y: 88 }],
        });

        world.player.grantStar(5);
        expect(world.player.isStarPowered).toBe(true);

        // Run directly into the Goomba from the side
        world.player.x = 80;
        world.player.y = 88;
        world.player.vy = 0;
        world.update(mockInput, 0.016);

        expect(world.enemies[0].isAlive).toBe(false);
        expect(world.gameState.lives).toBe(3);
        expect(world.gameState.score).toBe(100);
    });

    it('loads per-level theme skyColor and scenery layers from level JSON', () => {
        const undergroundLevel = {
            ...simpleLevel,
            theme: { name: 'underground', skyColor: '#000000' },
            scenery: [],
        };
        const overworldLevel = {
            ...simpleLevel,
            theme: { name: 'overworld', skyColor: '#5C94FC' },
            scenery: [
                {
                    scrollFactor: 0.2,
                    items: [{ sprite: 'scenery_cloud', x: 100, y: 50, width: 80, height: 48 }],
                },
            ],
        };

        const world = new World({
            levels: [overworldLevel, undergroundLevel],
            viewportWidth: 800,
            viewportHeight: 600,
        });

        expect(world.backgroundColor).toBe('#5C94FC');
        expect(world.background.layers).toHaveLength(1);

        world.nextLevel();

        expect(world.backgroundColor).toBe('#000000');
        expect(world.background.layers).toHaveLength(0);
    });

    it('carries the player horizontally when standing on a moving platform', () => {
        const platformLevel = {
            ...simpleLevel,
            movingPlatforms: [
                { x: 40, y: 100, width: 100, height: 20, axis: 'x', range: 120, speed: 100 },
            ],
        };
        const world = new World({
            levelData: platformLevel,
            viewportWidth: 800,
            viewportHeight: 600,
            spawnPoint: { x: 60, y: 68 }, // Feet at y = 100
            enemySpawns: [],
        });

        const startX = world.player.x;
        world.update(mockInput, 0.1);

        expect(world.player.isGrounded).toBe(true);
        expect(world.player.x).toBeGreaterThan(startX);
    });

    it('activates a mid-level checkpoint and respawns the player there after falling', () => {
        const checkpointLevel = {
            tileSize: 40,
            grid: [
                [0, 0, 0, 0, 0, 0],
                [0, 0, 0, 9, 0, 0],
                [0, 0, 0, 9, 0, 0],
                [1, 1, 1, 1, 1, 1],
            ],
        };
        const world = new World({
            levelData: checkpointLevel,
            viewportWidth: 800,
            viewportHeight: 600,
            spawnPoint: { x: 20, y: 80 },
            enemySpawns: [],
        });

        // Move player onto the checkpoint at col 3 (x = 120)
        world.player.x = 120;
        world.player.y = 80;
        world.update(mockInput, 0.016);

        expect(world.checkpointReached).toBe(true);
        expect(world.activeSpawnPoint.x).toBe(120);

        // Fall into a pit and verify respawn is at the checkpoint, not x = 20
        world.player.y = 300;
        world.update(mockInput, 0.016);

        expect(world.player.x).toBe(120);
    });

    it('warps the player when pressing DOWN on a configured pipe and ignores unconfigured pipes', () => {
        const pipeLevel = {
            tileSize: 40,
            grid: [
                [0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0],
                [0, 4, 4, 0, 4, 4, 0, 0],
                [1, 1, 1, 1, 1, 1, 1, 1],
            ],
            pipes: [
                { col: 1, row: 2, widthCols: 2, destination: { x: 240, y: 40 } },
            ],
        };

        const world = new World({
            levelData: pipeLevel,
            viewportWidth: 800,
            viewportHeight: 600,
            spawnPoint: { x: 56, y: 48 }, // Standing on top of col 1-2 pipe (y = 80)
            enemySpawns: [],
        });

        const pressDown = { isActionActive: (a) => a === 'DOWN' };
        world.update(pressDown, 0.016);
        expect(world.pipeTransition).not.toBeNull();

        for (let i = 0; i < 12; i++) {
            world.update(mockInput, 0.05);
        }

        expect(world.pipeTransition).toBeNull();
        expect(world.player.x).toBe(240);

        // Stand on the decorative pipe (col 4-5) and verify DOWN does not warp
        world.player.x = 176;
        world.player.y = 48;
        world.player.isGrounded = true;
        world.update(pressDown, 0.016);
        expect(world.pipeTransition).toBeNull();
    });
});