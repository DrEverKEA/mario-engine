import { PhysicsEngine } from '../physics/PhysicsEngine';
import { Player } from '../entities/Player';
import { Goomba } from '../entities/Goomba';
import { Mushroom } from '../entities/Mushroom';
import { TileMap, TILE_IDS } from '../level/TileMap';
import { Camera } from '../renderer/Camera';
import { GameState } from './GameState';
import { SoundManager } from '../audio/SoundManager';
import { ParticleSystem } from '../renderer/ParticleSystem';
import { FireFlower } from '../entities/FireFlower';
import { Fireball } from '../entities/Fireball';
import { Koopa } from '../entities/Koopa';
import { ParallaxBackground } from '../renderer/ParallaxBackground';
import { Starman } from '../entities/Starman';
import { MovingPlatform } from '../entities/MovingPlatform';

export class World {
    constructor(config) {
        this.levels = config.levels ?? [config.levelData];
        this.currentLevelIndex = 0;
        this.viewportWidth = config.viewportWidth;
        this.viewportHeight = config.viewportHeight;
        this.spawnPoint = config.spawnPoint ?? { x: 60, y: 100 };
        this.defaultEnemySpawns = config.enemySpawns ?? [
            { x: 420, y: 480 },
            { x: 820, y: 480 },
        ];
        this.sound = config.sound ?? new SoundManager();

        this.physics = new PhysicsEngine({
            gravity: 1600,
            maxFallSpeed: 800,
        });
        this.gameState = new GameState({
            lives: 3,
            timeLimit: config.timeLimit ?? 400,
            showTitleScreen: config.showTitleScreen ?? false,
        });

        this.wasMutePressed = false;
        this.wasPausePressed = false;
        this.wasRestartPressed = false;
        this.particles = new ParticleSystem();
        this.spriteSheet = config.spriteSheet ?? null;
        this.wasFirePressed = false;
        this.projectiles = [];
        this.customBackground = config.background ?? null;
        this.background = this.customBackground ?? new ParallaxBackground([]);
        this.backgroundColor = '#5C94FC';

        this.reset();
        this.gameState.isTitleScreen = this.gameState.showTitleScreen;
        if (this.gameState.isTitleScreen) this.sound.stopBgm?.();
    }

    /**
     * Resets the entire game back to Level 1 with a fresh GameState.
     */
    reset() {
        this.currentLevelIndex = 0;
        this.gameState.reset();
        this._loadLevel(this.currentLevelIndex, false);
        this.sound.startBgm?.();
    }

    /**
     * Advances to the next level in the queue, preserving score, coins, lives, and Big Mario state.
     */
    nextLevel() {
        if (this.currentLevelIndex >= this.levels.length - 1) return;
        this.currentLevelIndex += 1;
        this.gameState.isLevelComplete = false;
        this.gameState.resetTimer();
        this._loadLevel(this.currentLevelIndex, true);
        this.sound.startBgm?.();
    }

    /**
     * Builds the TileMap, Player, Enemies, Items, and Camera for a specific level index.
     *
     * @param {number} index
     * @param {boolean} preservePowerState
     * @private
     */
    _loadLevel(index, preservePowerState) {
        const levelData = this.levels[index];
        this.backgroundColor = levelData.theme?.skyColor ?? '#5C94FC';
        this.background = this.customBackground ?? new ParallaxBackground(levelData.scenery ?? []);
        const wasBig = preservePowerState && this.player?.isBig;
        const wasFire = preservePowerState && this.player?.hasFire;

        this.tileMap = new TileMap(levelData);
        this.player = new Player({ x: this.spawnPoint.x, y: this.spawnPoint.y });

        this.activeSpawnPoint = { ...this.spawnPoint };
        this.checkpointReached = false;
        this.platforms = (levelData.movingPlatforms ?? []).map((p) => new MovingPlatform(p));

        this.pipes = levelData.pipes ?? [];
        this.castle = levelData.castle ?? null;
        this.pipeTransition = null;

        if (wasFire) {
            this.player.grantFire();
        } else if (wasBig) {
            this.player.grow();
        }

        const spawns = levelData.enemySpawns ?? this.defaultEnemySpawns;
        this.enemies = spawns.map((pos) =>
            pos.type === 'koopa'
                ? new Koopa({ x: pos.x, y: pos.y })
                : new Goomba({ x: pos.x, y: pos.y })
        );
        this.items = [];

        this.worldHeight = this.tileMap.rows * this.tileMap.tileSize;
        this.camera = new Camera({
            viewportWidth: this.viewportWidth,
            viewportHeight: this.viewportHeight,
            worldWidth: this.tileMap.cols * this.tileMap.tileSize,
            worldHeight: this.worldHeight,
            allowScrollBack: true,
        });

        this.projectiles = [];
        this.particles.clear();
    }

    update(input, dt) {
        const isMutePressed = input.isActionActive('MUTE');
        if (isMutePressed && !this.wasMutePressed) {
            this.sound.toggleMute();
        }
        this.wasMutePressed = isMutePressed;

        if (this.gameState.isTitleScreen) {
            const isStartPressed = input.isActionActive('RESTART') || input.isActionActive('JUMP');
            if (isStartPressed && !this.wasRestartPressed) {
                this.gameState.startGame();
                this.sound.play('powerUp');
                this.sound.startBgm?.();
            }
            this.wasRestartPressed = isStartPressed;
            return;
        }

        const isPausePressed = input.isActionActive('PAUSE');
        if (isPausePressed && !this.wasPausePressed) {
            this.gameState.togglePause();
            this.sound.play('pause');
            if (this.gameState.isPaused) {
                this.sound.stopBgm?.();
            } else {
                this.sound.startBgm?.();
            }
        }
        this.wasPausePressed = isPausePressed;

        const isRestartPressed = input.isActionActive('RESTART');
        if (isRestartPressed && !this.wasRestartPressed) {
            if (this.gameState.isLevelComplete && !this.gameState.isGameWon) {
                this.nextLevel();
            } else {
                this.reset();
            }
            this.wasRestartPressed = isRestartPressed;
            return;
        }
        this.wasRestartPressed = isRestartPressed;

        if (this.gameState.isPaused || this.gameState.isGameOver || this.gameState.isLevelComplete) {
            this.sound.stopBgm?.();
            return;
        }

        if (this.pipeTransition) {
            this.pipeTransition.timer += dt;
            this.player.y += 90 * dt;
            this.particles.update(dt);

            if (this.pipeTransition.timer >= this.pipeTransition.duration) {
                const { targetLevelIndex, targetX, targetY } = this.pipeTransition;
                this.pipeTransition = null;

                if (targetLevelIndex !== this.currentLevelIndex) {
                    this._loadLevel(targetLevelIndex, true);
                }

                this.player.x = targetX;
                this.player.y = targetY;
                this.player.vx = 0;
                this.player.vy = 0;
                this.player.isCrouching = false;
                this.camera.follow(this.player);
            }
            return;
        }

        // Countdown timer check
        if (this.gameState.tickTimer(dt)) {
            this.gameState.loseLife();
            if (this.gameState.isGameOver) this.sound.stopBgm?.();
            this.sound.play(this.gameState.isGameOver ? 'gameOver' : 'damage');
            if (!this.gameState.isGameOver) {
                this.gameState.resetTimer();
                this.player.respawn(this.activeSpawnPoint.x, this.activeSpawnPoint.y);
                this.particles.clear();
                this.camera.follow(this.player);
            }
            return;
        }

        this.player.updateTimers(dt);
        if (this.player.handleInput(input, dt)) {
            this.sound.play('jump');
        }

        const isFirePressed = input.isActionActive('FIRE');
        if (isFirePressed && !this.wasFirePressed && this.player.hasFire && this.projectiles.length < 2) {
            const dir = this.player.facingLeft ? -1 : 1;
            const spawnX = dir === 1 ? this.player.x + this.player.width : this.player.x - 14;
            this.projectiles.push(
                new Fireball({
                    x: spawnX,
                    y: this.player.y + this.player.height * 0.35,
                    direction: dir,
                })
            );
            this.sound.play('fireball');
        }
        this.wasFirePressed = isFirePressed;

        this.physics.applyPhysics(this.player, dt, this.tileMap, ({ tile, side }) => {
            if (side === 'bottom') {
                this._handleTileBump(tile);
            }
        });

        for (const platform of this.platforms) {
            platform.update(dt);

            const prevBottom = this.player.y + this.player.height - this.player.vy * dt;
            const overlapsX =
                this.player.x + this.player.width > platform.x &&
                this.player.x < platform.x + platform.width;
            const landingOnTop =
                this.player.vy >= 0 &&
                prevBottom <= platform.y + 8 &&
                this.player.y + this.player.height >= platform.y;

            if (overlapsX && landingOnTop) {
                this.player.y = platform.y - this.player.height;
                this.player.vy = 0;
                this.player.isGrounded = true;
                this.player.x += platform.dx;
            }
        }

        const activePipe = this._getStandingWarpPipe();
        if (activePipe && input.isActionActive('DOWN')) {
            this.pipeTransition = {
                timer: 0,
                duration: 0.45,
                targetLevelIndex: activePipe.targetLevelIndex ?? this.currentLevelIndex,
                targetX: activePipe.destination.x,
                targetY: activePipe.destination.y,
            };
            this.player.vx = 0;
            this.player.vy = 0;
            this.player.isCrouching = true;
            this.sound.play('pipe');
            return;
        }

        if (this.player.y > this.worldHeight) {
            this.gameState.loseLife();
            if (this.gameState.isGameOver) this.sound.stopBgm?.();
            this.sound.play(this.gameState.isGameOver ? 'gameOver' : 'damage');
            if (!this.gameState.isGameOver) {
                this.gameState.resetTimer();
                this.player.respawn(this.activeSpawnPoint.x, this.activeSpawnPoint.y);
                this.particles.clear();
                this.camera.follow(this.player);
            }
            return;
        }

        if (!this.checkpointReached && this.tileMap.isTouchingTile(this.player, TILE_IDS.CHECKPOINT)) {
            this.checkpointReached = true;
            this.activeSpawnPoint = { x: this.player.x, y: Math.max(0, this.player.y - 16) };
            this.gameState.addScore(500);
            this.particles.spawnFloatingText(
                this.player.x + this.player.width / 2,
                this.player.y - 10,
                'CHECKPOINT!',
                '#00E676'
            );
            this.sound.play('powerUp');
        }

        if (this.tileMap.isTouchingTile(this.player, TILE_IDS.FLAGPOLE)) {
            const isFinalLevel = this.currentLevelIndex >= this.levels.length - 1;
            this.gameState.completeLevel(isFinalLevel);
            this.sound.stopBgm?.();
            this.sound.play('levelComplete');
            return;
        }

        for (const item of this.items) {
            if (!item.isAlive) continue;

            item.update();
            this.physics.applyPhysics(item, dt, this.tileMap, ({ side }) => {
                if (side === 'left' || side === 'right') {
                    item.reverseDirection();
                } else if (side === 'top' && typeof item.bounce === 'function') {
                    item.bounce();
                }
            });

            if (this.physics.checkAABBOverlap(this.player, item)) {
                item.collect();
                if (item.type === 'starman') {
                    this.player.grantStar(10);
                } else if (item.type === 'fireFlower') {
                    this.player.grantFire();
                } else {
                    this.player.grow();
                }
                this.gameState.addScore(1000);
                this.particles.spawnFloatingText(item.x + item.width / 2, item.y, '+1000', '#FFD700');
                this.sound.play('powerUp');
            }
        }

        for (const enemy of this.enemies) {
            if (!enemy.isAlive) continue;

            enemy.update(dt);
            this.physics.applyPhysics(enemy, dt, this.tileMap, ({ side }) => {
                if (side === 'left' || side === 'right') {
                    enemy.reverseDirection();
                }
            });

            if (this.physics.checkAABBOverlap(this.player, enemy)) {
                this._handlePlayerEnemyCollision(enemy, dt);
            }
        }

        for (const shell of this.enemies) {
            if (!shell.isAlive || shell.state !== 'shell_sliding') continue;

            for (const other of this.enemies) {
                if (other === shell || !other.isAlive) continue;
                if (this.physics.checkAABBOverlap(shell, other)) {
                    other.defeat();
                    this.gameState.addScore(100);
                    this.particles.spawnFloatingText(other.x + other.width / 2, other.y, '+100');
                    this.sound.play('stomp');
                }
            }
        }

        for (const fireball of this.projectiles) {
            if (!fireball.isAlive) continue;

            fireball.update(dt);
            this.physics.applyPhysics(fireball, dt, this.tileMap, ({ side }) => {
                if (side === 'top') {
                    fireball.bounce();
                } else if (side === 'left' || side === 'right') {
                    fireball.destroy();
                }
            });

            const activePipe = this._getStandingWarpPipe();
            if (activePipe && input.isActionActive('DOWN')) {
                this.pipeTransition = {
                    timer: 0,
                    duration: 0.45,
                    targetLevelIndex: activePipe.targetLevelIndex ?? this.currentLevelIndex,
                    targetX: activePipe.destination.x,
                    targetY: activePipe.destination.y,
                };
                this.player.vx = 0;
                this.player.vy = 0;
                this.player.isCrouching = true;
                this.sound.play('pipe');
                return;
            }

            if (fireball.y > this.worldHeight) {
                fireball.destroy();
            }

            for (const enemy of this.enemies) {
                if (!enemy.isAlive || !fireball.isAlive) continue;
                if (this.physics.checkAABBOverlap(fireball, enemy)) {
                    enemy.defeat();
                    fireball.destroy();
                    this.gameState.addScore(100);
                    this.particles.spawnFloatingText(enemy.x + enemy.width / 2, enemy.y, '+100');
                    this.sound.play('stomp');
                }
            }
        }
        this.projectiles = this.projectiles.filter((p) => p.isAlive);

        this.particles.update(dt);
        this.camera.follow(this.player);
    }

    _handleTileBump(tile) {
        const result = this.tileMap.bumpTile(tile.col, tile.row, this.player.isBig);

        if (result === 'COIN') {
            this.gameState.addCoin();
            this.sound.play('coin');
            this.particles.spawnCoinPop(tile.left, tile.top, this.tileMap.tileSize);
            this.particles.spawnFloatingText(tile.left + this.tileMap.tileSize / 2, tile.top - 10, '+200', '#FFD700');
        } else if (result === 'MUSHROOM') {
            const ItemClass = this.player.isBig ? FireFlower : Mushroom;
            this.items.push(
                new ItemClass({
                    x: tile.left + 4,
                    y: tile.top - 32,
                })
            );
            this.sound.play('powerUp');
        } else if (result === 'STAR') {
            this.items.push(
                new Starman({
                    x: tile.left + 6,
                    y: tile.top - 30,
                })
            );
            this.sound.play('powerUp');
        } else if (result === 'BRICK_SHATTERED') {
            this.gameState.addScore(50);
            this.sound.play('brickBreak');
            this.particles.spawnBrickDebris(tile.left, tile.top, this.tileMap.tileSize);
            this.particles.spawnFloatingText(tile.left + this.tileMap.tileSize / 2, tile.top, '+50');
        }

        for (const enemy of this.enemies) {
            if (!enemy.isAlive) continue;
            const onTileX = enemy.x + enemy.width > tile.left && enemy.x < tile.right;
            const onTileY = Math.abs(enemy.y + enemy.height - tile.top) <= 4;
            if (onTileX && onTileY) {
                enemy.defeat();
                this.gameState.addScore(100);
                this.particles.spawnFloatingText(enemy.x + enemy.width / 2, enemy.y, '+100');
                this.sound.play('stomp');
            }
        }
    }

    _handlePlayerEnemyCollision(enemy, dt) {
        if (this.player.isStarPowered) {
            enemy.defeat();
            this.gameState.addScore(100);
            this.particles.spawnFloatingText(enemy.x + enemy.width / 2, enemy.y, '+100', '#FFD700');
            this.sound.play('stomp');
            return;
        }
        // 1. Touching a stationary shell from any angle kicks it
        if (enemy.state === 'shell_idle') {
            const playerCenter = this.player.x + this.player.width / 2;
            const enemyCenter = enemy.x + enemy.width / 2;
            const kickDir = playerCenter < enemyCenter ? 1 : -1;

            enemy.kick(kickDir);
            // Push shell just outside player's hitbox so it doesn't damage on the next frame
            enemy.x =
                kickDir === 1
                    ? this.player.x + this.player.width + 2
                    : this.player.x - enemy.width - 2;

            if (this.player.vy > 0) {
                this.player.vy = -300;
            }
            this.sound.play('stomp');
            return;
        }

        const prevBottom = this.player.y + this.player.height - this.player.vy * dt;
        const isStomp = this.player.vy > 0 && prevBottom <= enemy.y + enemy.height * 0.5;

        if (isStomp) {
            if (typeof enemy.enterShell === 'function') {
                enemy.enterShell();
            } else {
                enemy.defeat();
            }
            this.player.vy = -420;
            this.gameState.addScore(100);
            this.particles.spawnFloatingText(enemy.x + enemy.width / 2, enemy.y, '+100');
            this.sound.play('stomp');
        } else if (!this.player.isInvulnerable) {
            if (this.player.isBig) {
                this.player.shrink(2.0);
                this.sound.play('damage');
            } else {
                this.gameState.loseLife();
                if (this.gameState.isGameOver) this.sound.stopBgm?.();
                this.sound.play(this.gameState.isGameOver ? 'gameOver' : 'damage');
                if (!this.gameState.isGameOver) {
                    this.gameState.resetTimer();
                    this.player.respawn(this.activeSpawnPoint.x, this.activeSpawnPoint.y);
                }
            }
        }
    }

    render(ctx, canvasWidth, canvasHeight) {
        ctx.clearRect(0, 0, canvasWidth, canvasHeight);
        ctx.fillStyle = this.backgroundColor;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        this.background.render(ctx, this.camera.x, canvasWidth, this.spriteSheet);

        ctx.save();
        ctx.translate(-Math.round(this.camera.x), -Math.round(this.camera.y));

        this._renderCastle(ctx);

        // Draw player behind tiles while sinking into a pipe
        if (this.pipeTransition) {
            this.player.render(ctx, this.spriteSheet);
        }

        this.tileMap.render(ctx, this.spriteSheet);

        for (const platform of this.platforms) {
            platform.render(ctx);
        }

        for (const item of this.items) {
            if (item.isAlive) item.render(ctx, this.spriteSheet);
        }
        for (const enemy of this.enemies) {
            if (enemy.isAlive) enemy.render(ctx, this.spriteSheet);
        }

        if (!this.pipeTransition) {
            this.player.render(ctx, this.spriteSheet);

            const standingPipe = this._getStandingWarpPipe();
            if (standingPipe) {
                const px = (standingPipe.col + (standingPipe.widthCols ?? 2) / 2) * this.tileMap.tileSize;
                const py = standingPipe.row * this.tileMap.tileSize - 48 + Math.sin(Date.now() / 150) * 4;
                ctx.fillStyle = '#FBD000';
                ctx.font = 'bold 16px monospace';
                ctx.textAlign = 'center';
                ctx.fillText('▼', px, py);
            }
        }

        for (const fireball of this.projectiles) {
            if (fireball.isAlive) fireball.render(ctx, this.spriteSheet);
        }

        this.particles.render(ctx);

        ctx.restore();

        this._renderHUD(ctx, canvasWidth, canvasHeight);
    }

    _renderHUD(ctx, canvasWidth, canvasHeight) {
        if (this.gameState.isTitleScreen) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
            ctx.fillRect(0, 0, canvasWidth, canvasHeight);

            ctx.fillStyle = '#FBD000';
            ctx.font = 'bold 44px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('SUPER MARIO ENGINE', canvasWidth / 2, canvasHeight / 2 - 40);

            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 20px monospace';
            ctx.fillText('Press ENTER or SPACE to Start', canvasWidth / 2, canvasHeight / 2 + 15);

            ctx.font = '15px monospace';
            ctx.fillText('Move: Arrows/WASD  |  Jump: Space  |  Fire: F/Shift  |  Mute: M', canvasWidth / 2, canvasHeight / 2 + 60);
            return;
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 18px monospace';
        ctx.textAlign = 'left';

        ctx.fillText(`SCORE: ${String(this.gameState.score).padStart(6, '0')}`, 20, 32);
        ctx.fillText(`COINS: ${String(this.gameState.coins).padStart(2, '0')}`, 210, 32);
        ctx.fillText(`WORLD: 1-${this.currentLevelIndex + 1}`, 360, 32);
        ctx.fillText(`TIME: ${String(Math.ceil(this.gameState.timeRemaining)).padStart(3, '0')}`, 510, 32);
        ctx.fillText(`LIVES: ${this.gameState.lives}`, 660, 32);

        if (this.gameState.isPaused || this.gameState.isGameOver || this.gameState.isLevelComplete) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
            ctx.fillRect(0, 0, canvasWidth, canvasHeight);

            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 48px monospace';
            ctx.textAlign = 'center';

            const title = this.gameState.isGameWon
                ? 'YOU WIN!'
                : this.gameState.isLevelComplete
                    ? 'LEVEL COMPLETE!'
                    : this.gameState.isGameOver
                        ? 'GAME OVER'
                        : 'PAUSED';
            ctx.fillText(title, canvasWidth / 2, canvasHeight / 2 - 10);

            ctx.font = 'bold 18px monospace';
            const subtitle = this.gameState.isPaused
                ? 'Press P / ESC to Resume  |  Press R to Restart'
                : this.gameState.isLevelComplete && !this.gameState.isGameWon
                    ? 'Press ENTER or R for Next Level'
                    : 'Press ENTER or R to Play Again';
            ctx.fillText(subtitle, canvasWidth / 2, canvasHeight / 2 + 35);
        }
    }

    /**
     * Returns the warp pipe config if the player is grounded on top of its rim, otherwise null.
     * @private
     */
    _getStandingWarpPipe() {
        if (!this.player.isGrounded || !this.pipes.length) return null;

        const tileSize = this.tileMap.tileSize;
        const playerCenterX = this.player.x + this.player.width / 2;
        const playerBottom = this.player.y + this.player.height;

        return (
            this.pipes.find((pipe) => {
                const left = pipe.col * tileSize;
                const right = (pipe.col + (pipe.widthCols ?? 2)) * tileSize;
                const top = pipe.row * tileSize;
                return playerCenterX >= left && playerCenterX <= right && Math.abs(playerBottom - top) <= 4;
            }) ?? null
        );
    }

    /**
     * Renders a large retro castle landmark at the level's configured castle coordinates.
     * @param {CanvasRenderingContext2D} ctx
     * @private
     */
    _renderCastle(ctx) {
        if (!this.castle) return;

        const tileSize = this.tileMap.tileSize;
        const x = this.castle.col * tileSize;
        const groundY = this.castle.groundRow * tileSize;

        const baseW = 280;
        const baseH = 140;
        const baseY = groundY - baseH;
        const keepW = 160;
        const keepH = 120;
        const keepX = x + (baseW - keepW) / 2;
        const keepY = baseY - keepH;

        // Stone walls
        ctx.fillStyle = '#9E9E9E';
        ctx.fillRect(x, baseY, baseW, baseH);
        ctx.fillRect(keepX, keepY, keepW, keepH);

        // Battlements (crenellations)
        for (let i = 0; i < 7; i++) {
            ctx.fillRect(x + 8 + i * 40, baseY - 22, 24, 22);
        }
        for (let i = 0; i < 4; i++) {
            ctx.fillRect(keepX + 8 + i * 40, keepY - 22, 24, 22);
        }

        // Stone mortar lines
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
        ctx.lineWidth = 2;
        for (let y = keepY + 20; y < groundY; y += 20) {
            const left = y < baseY ? keepX : x;
            const width = y < baseY ? keepW : baseW;
            ctx.beginPath();
            ctx.moveTo(left, y);
            ctx.lineTo(left + width, y);
            ctx.stroke();
        }

        // Arched main entrance
        ctx.fillStyle = '#111111';
        ctx.fillRect(x + 112, groundY - 56, 56, 56);
        ctx.beginPath();
        ctx.arc(x + 140, groundY - 56, 28, Math.PI, 0);
        ctx.fill();

        // Barred keep windows
        ctx.fillRect(keepX + 28, keepY + 35, 20, 34);
        ctx.fillRect(keepX + 112, keepY + 35, 20, 34);

        // Roof spire and red flag
        const poleX = x + baseW / 2 - 2;
        ctx.fillStyle = '#CFD8DC';
        ctx.fillRect(poleX, keepY - 72, 4, 50);
        ctx.fillStyle = '#FBD000';
        ctx.beginPath();
        ctx.arc(poleX + 2, keepY - 74, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#E53935';
        ctx.fillRect(poleX + 4, keepY - 68, 28, 18);
    }
}