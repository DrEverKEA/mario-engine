import { describe, it, expect } from 'vitest';
import { Fireball } from './Fireball';

describe('Fireball', () => {
    it('moves in its facing direction and bounces upward on floor contact', () => {
        const fb = new Fireball({ x: 100, y: 100, direction: 1 });
        fb.update(0.016);
        expect(fb.vx).toBeGreaterThan(0);

        fb.bounce();
        expect(fb.vy).toBeLessThan(0);
    });

    it('destroys itself when its lifetime expires', () => {
        const fb = new Fireball({ x: 100, y: 100, life: 0.5 });
        fb.update(0.6);
        expect(fb.isAlive).toBe(false);
    });
});