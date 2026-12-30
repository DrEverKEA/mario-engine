import { describe, it, expect } from 'vitest';
import { Starman } from './Starman';

describe('Starman', () => {
    it('moves horizontally, bounces upward, reverses direction, and can be collected', () => {
        const star = new Starman({ x: 100, y: 100 });
        star.update();
        expect(star.vx).toBeGreaterThan(0);

        star.bounce();
        expect(star.vy).toBeLessThan(0);

        star.reverseDirection();
        star.update();
        expect(star.vx).toBeLessThan(0);

        star.collect();
        expect(star.isAlive).toBe(false);
    });
});