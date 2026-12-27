import { describe, it, expect } from 'vitest';
import { ParticleSystem } from './ParticleSystem';

describe('ParticleSystem', () => {
    it('spawns 4 brick debris shards and prunes them after their lifetime expires', () => {
        const vfx = new ParticleSystem();
        vfx.spawnBrickDebris(100, 200, 40);

        expect(vfx.particles).toHaveLength(4);

        // Advance past maxLife (0.7s)
        vfx.update(0.8);
        expect(vfx.particles).toHaveLength(0);
    });

    it('spawns a popping coin that moves upward initially', () => {
        const vfx = new ParticleSystem();
        vfx.spawnCoinPop(100, 200, 40);

        expect(vfx.particles).toHaveLength(1);
        const startY = vfx.particles[0].y;

        vfx.update(0.05);
        expect(vfx.particles[0].y).toBeLessThan(startY);
    });

    it('spawns floating score text that drifts upward and expires', () => {
        const vfx = new ParticleSystem();
        vfx.spawnFloatingText(100, 200, '+100');

        expect(vfx.texts).toHaveLength(1);
        vfx.update(0.1);
        expect(vfx.texts[0].y).toBeLessThan(200);

        vfx.update(1.0);
        expect(vfx.texts).toHaveLength(0);
    });
});