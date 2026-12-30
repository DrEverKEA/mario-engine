import { describe, it, expect } from 'vitest';
import { MovingPlatform } from './MovingPlatform';

describe('MovingPlatform', () => {
    it('oscillates horizontally within its range and tracks dx', () => {
        const plat = new MovingPlatform({ x: 100, y: 200, axis: 'x', range: 100, speed: 100 });
        plat.update(0.5);
        expect(plat.x).toBe(150);
        expect(plat.dx).toBe(50);

        plat.update(0.6); // Hits 200 and reverses direction
        expect(plat.x).toBe(200);
        expect(plat.direction).toBe(-1);

        plat.update(0.5);
        expect(plat.x).toBe(150);
        expect(plat.dx).toBe(-50);
    });
});