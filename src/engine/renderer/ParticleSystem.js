/**
 * Manages lightweight procedural VFX (brick debris, popping coins, floating score text).
 * Rendered in World Space so effects scroll naturally with the Camera.
 */
export class ParticleSystem {
    constructor() {
        /** @type {Array<Object>} Active physical particles (debris, coins) */
        this.particles = [];

        /** @type {Array<Object>} Active floating text popups (+100, +200, etc.) */
        this.texts = [];
    }

    /**
     * Clears all active particles and floating texts (e.g., on level change or reset).
     */
    clear() {
        this.particles = [];
        this.texts = [];
    }

    /**
     * Spawns 4 brick shards bursting outward from a shattered brick tile.
     *
     * @param {number} x - Tile left X (px).
     * @param {number} y - Tile top Y (px).
     * @param {number} [tileSize=40]
     */
    spawnBrickDebris(x, y, tileSize = 40) {
        const half = tileSize / 2;
        const shardSize = 10;
        const configs = [
            { ox: 4, oy: 4, vx: -120, vy: -380 },
            { ox: half + 4, oy: 4, vx: 120, vy: -380 },
            { ox: 4, oy: half + 4, vx: -90, vy: -260 },
            { ox: half + 4, oy: half + 4, vx: 90, vy: -260 },
        ];

        for (const c of configs) {
            this.particles.push({
                x: x + c.ox,
                y: y + c.oy,
                width: shardSize,
                height: shardSize,
                vx: c.vx,
                vy: c.vy,
                gravity: 1400,
                color: '#B84A39',
                life: 0.7,
                maxLife: 0.7,
            });
        }
    }

    /**
     * Spawns a gold coin popping upward out of a Question Block.
     *
     * @param {number} x - Tile left X (px).
     * @param {number} y - Tile top Y (px).
     * @param {number} [tileSize=40]
     */
    spawnCoinPop(x, y, tileSize = 40) {
        this.particles.push({
            x: x + tileSize / 2 - 7,
            y: y - 16,
            width: 14,
            height: 22,
            vx: 0,
            vy: -360,
            gravity: 1200,
            color: '#FFD700',
            life: 0.5,
            maxLife: 0.5,
        });
    }

    /**
     * Spawns a floating score popup (e.g., '+100', '+200', '+1000').
     *
     * @param {number} x - World X position (px).
     * @param {number} y - World Y position (px).
     * @param {string} text - Label to display.
     * @param {string} [color='#FFFFFF']
     */
    spawnFloatingText(x, y, text, color = '#FFFFFF') {
        this.texts.push({
            x,
            y,
            text,
            color,
            vy: -60,
            life: 0.75,
            maxLife: 0.75,
        });
    }

    /**
     * Advances all active particles and floating texts, pruning expired ones.
     *
     * @param {number} dt - Delta time in seconds.
     */
    update(dt) {
        for (const p of this.particles) {
            p.vy += p.gravity * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt;
        }
        this.particles = this.particles.filter((p) => p.life > 0);

        for (const t of this.texts) {
            t.y += t.vy * dt;
            t.life -= dt;
        }
        this.texts = this.texts.filter((t) => t.life > 0);
    }

    /**
     * Renders all active particles and floating texts in World Space.
     *
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx) {
        for (const p of this.particles) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, p.width, p.height);
            ctx.restore();
        }

        for (const t of this.texts) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
            ctx.fillStyle = t.color;
            ctx.font = 'bold 14px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(t.text, t.x, t.y);
            ctx.restore();
        }
    }
}