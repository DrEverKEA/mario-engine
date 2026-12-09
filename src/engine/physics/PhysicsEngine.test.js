import { describe, it, expect } from 'vitest';
import { PhysicsEngine } from './PhysicsEngine';

describe('PhysicsEngine', () => {
    it('applies gravity and updates vertical position', () => {
        const physics = new PhysicsEngine({ gravity: 1000, maxFallSpeed: 800 });
        const entity = { x: 0, y: 0, vx: 0, vy: 0, width: 32, height: 32, isGrounded: false };

        physics.applyPhysics(entity, 0.1, 500);

        // vy = 0 + 1000 * 0.1 = 100; y = 0 + 100 * 0.1 = 10
        expect(entity.vy).toBe(100);
        expect(entity.y).toBe(10);
        expect(entity.isGrounded).toBe(false);
    });

    it('caps fall speed at maxFallSpeed (terminal velocity)', () => {
        const physics = new PhysicsEngine({ gravity: 5000, maxFallSpeed: 800 });
        const entity = { x: 0, y: 0, vx: 0, vy: 700, width: 32, height: 32, isGrounded: false };

        physics.applyPhysics(entity, 0.1, 5000);

        expect(entity.vy).toBe(800);
    });

    it('snaps entity to floor and sets isGrounded when landing', () => {
        const physics = new PhysicsEngine({ gravity: 1000, maxFallSpeed: 800 });
        const entity = { x: 0, y: 480, vx: 0, vy: 200, width: 32, height: 32, isGrounded: false };

        physics.applyPhysics(entity, 0.1, 500);

        // Floor is at 500, entity height is 32 -> feet rest at 500, top at 468
        expect(entity.y).toBe(468);
        expect(entity.vy).toBe(0);
        expect(entity.isGrounded).toBe(true);
    });
});