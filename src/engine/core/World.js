import { PhysicsEngine } from '../physics/PhysicsEngine';
import { Player } from '../entities/Player';
import { Goomba } from '../entities/Goomba';
import { TileMap } from '../level/TileMap';
import { Camera } from '../renderer/Camera';
import { GameState } from './GameState';

/**
 * Orchestrates a playable level: physics, entities, tile interactions,
 * camera tracking, game state, and HUD rendering.
 */
export class World {
    /**
     * @param {Object} config
     * @param {Object} config.levelData - Parsed JSON level data.
     * @param {number} config.viewportWidth - Canvas logical width (px).
     * @param {number} config.viewportHeight - Canvas logical height (px).
     * @param {{ x: number, y: number }} [config.spawnPoint={ x: 60, y: 100 }] - Player spawn coordinates.
     * @param {Array<{ x: number, y: number }>} [config.enemySpawns] - Initial Goomba spawn positions.
     */
    constructor(config) {
        this.spawnPoint = config.spawnPoint ?? { x: 60, y: 100 };
        this.physics = new PhysicsEngine({
            gravity: 1600,
            maxFallSpeed: 800,
        });
        this.tileMap = new TileMap(config.levelData);
        this.gameState = new GameState({ lives: 3 });
        this.player = new Player({ x: this.spawnPoint.x, y: this.spawnPoint.y });

        const defaultEnemies = [
            { x: 420, y: 480 },
            { x: 820, y: 480 },
        ];
        this.enemies = (config.enemySpawns ?? defaultEnemies).map(
            (pos) => new Goomba({ x: pos.x, y: pos.y })
        );

        this.camera = new Camera({
            viewportWidth: config.viewportWidth,
            viewportHeight: config.viewportHeight,
            worldWidth: this.tileMap.cols * this.tileMap.tileSize,
            worldHeight: this.tileMap.rows * this.tileMap.tileSize,
            allowScrollBack: true,
        });
    }

    /**
     * Advances the entire world simulation by one frame.
     *
     * @param {import('../input/InputHandler').InputHandler} input
     * @param {number} dt - Delta time in seconds.
     */
    update(input, dt) {
        if (this.gameState.isGameOver) return;

        this.player.handleInput(input, dt);
        this.physics.applyPhysics(this.player, dt, this.tileMap, ({ tile, side }) => {
            if (side === 'bottom') {
                this._handleTileBump(tile);
            }
        });

        for (const enemy of this.enemies) {
            if (!enemy.isAlive) continue;

            enemy.update();
            this.physics.applyPhysics(enemy, dt, this.tileMap, ({ side }) => {
                if (side === 'left' || side === 'right') {
                    enemy.reverseDirection();
                }
            });

            if (this.physics.checkAABBOverlap(this.player, enemy)) {
                this._handlePlayerEnemyCollision(enemy, dt);
            }
        }

        this.camera.follow(this.player);
    }

    /**
     * Resolves Question Block / Brick bumps and defeats enemies standing on the bumped tile.
     *
     * @param {{ col: number, row: number, left: number, right: number, top: number }} tile
     * @private
     */
    _handleTileBump(tile) {
        const result = this.tileMap.bumpTile(tile.col, tile.row);
        if (result === 'COIN') {
            this.gameState.addCoin();
        } else if (result === 'BRICK_SHATTERED') {
            this.gameState.addScore(50);
        }

        for (const enemy of this.enemies) {
            if (!enemy.isAlive) continue;
            const onTileX = enemy.x + enemy.width > tile.left && enemy.x < tile.right;
            const onTileY = Math.abs(enemy.y + enemy.height - tile.top) <= 4;
            if (onTileX && onTileY) {
                enemy.defeat();
                this.gameState.addScore(100);
            }
        }
    }

    /**
     * Resolves stomp vs. side-hit damage when the player overlaps an enemy.
     *
     * @param {Goomba} enemy
     * @param {number} dt
     * @private
     */
    _handlePlayerEnemyCollision(enemy, dt) {
        const prevBottom = this.player.y + this.player.height - this.player.vy * dt;
        const isStomp = this.player.vy > 0 && prevBottom <= enemy.y + enemy.height * 0.5;

        if (isStomp) {
            enemy.defeat();
            this.player.vy = -420;
            this.gameState.addScore(100);
        } else {
            this.gameState.loseLife();
            this.player.x = this.spawnPoint.x;
            this.player.y = this.spawnPoint.y;
            this.player.vx = 0;
            this.player.vy = 0;
        }
    }

    /**
     * Renders the world in Camera Space, then draws the HUD in Screen Space.
     *
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} canvasWidth
     * @param {number} canvasHeight
     */
    render(ctx, canvasWidth, canvasHeight) {
        ctx.clearRect(0, 0, canvasWidth, canvasHeight);

        // 1. World Space (shifted by camera)
        ctx.save();
        ctx.translate(-Math.round(this.camera.x), -Math.round(this.camera.y));

        this.tileMap.render(ctx);
        for (const enemy of this.enemies) {
            if (enemy.isAlive) {
                enemy.render(ctx);
            }
        }
        this.player.render(ctx);

        ctx.restore();

        // 2. Screen Space (fixed HUD overlay)
        this._renderHUD(ctx, canvasWidth, canvasHeight);
    }

    /**
     * Draws Score, Coins, Lives, and Game Over banner fixed to the screen.
     *
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} canvasWidth
     * @param {number} canvasHeight
     * @private
     */
    _renderHUD(ctx, canvasWidth, canvasHeight) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 20px monospace';
        ctx.textAlign = 'left';

        ctx.fillText(`SCORE: ${String(this.gameState.score).padStart(6, '0')}`, 20, 32);
        ctx.fillText(`COINS: ${String(this.gameState.coins).padStart(2, '0')}`, 260, 32);
        ctx.fillText(`LIVES: ${this.gameState.lives}`, 440, 32);

        if (this.gameState.isGameOver) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
            ctx.fillRect(0, 0, canvasWidth, canvasHeight);

            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 48px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('GAME OVER', canvasWidth / 2, canvasHeight / 2);
        }
    }
}