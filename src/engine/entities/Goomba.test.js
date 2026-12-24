import { describe, it, expect } from 'vitest';
import { Goomba } from './Goomba';

describe('Goomba', () => {
    it('patrols in its initial direction on update', () => {
        const goomba = new Goomba({ speed: 80, direction: -1 });
        goomba.update();
        expect(goomba.vx).toBe(-80);
    });

    it('reverses direction cleanly when hitting a wall', () => {
        const goomba = new Goomba({ speed: 80, direction: -1 });
        goomba.reverseDirection();
        expect(goomba.direction).toBe(1);
        expect(goomba.vx).toBe(80);
    });

    it('stops moving and sets isAlive to false when defeated', () => {
        const goomba = new Goomba({ speed: 80, direction: -1 });
        goomba.update();
        goomba.defeat();

        expect(goomba.isAlive).toBe(false);
        expect(goomba.vx).toBe(0);
    });
});