import { describe, it, expect } from 'vitest';
import { Player } from './Player';

/**
 * Helper that creates a mock InputHandler with specific active actions.
 * @param {string[]} activeActions
 */
const createMockInput = (activeActions = []) => ({
    isActionActive: (action) => activeActions.includes(action),
});

describe('Player', () => {
    it('accelerates right and clamps at maxSpeed', () => {
        const player = new Player({ acceleration: 1000, maxSpeed: 250 });

        player.handleInput(createMockInput(['RIGHT']), 0.1);
        expect(player.vx).toBe(100);

        // Accelerate past maxSpeed -> should clamp cleanly at 250
        player.handleInput(createMockInput(['RIGHT']), 0.5);
        expect(player.vx).toBe(250);
    });

    it('accelerates left and clamps at -maxSpeed', () => {
        const player = new Player({ acceleration: 1000, maxSpeed: 250 });

        player.handleInput(createMockInput(['LEFT']), 0.1);
        expect(player.vx).toBe(-100);

        player.handleInput(createMockInput(['LEFT']), 0.5);
        expect(player.vx).toBe(-250);
    });

    it('decelerates smoothly with friction and stops cleanly at 0', () => {
        const player = new Player({ friction: 1000 });
        player.vx = 150;

        player.handleInput(createMockInput([]), 0.1);
        expect(player.vx).toBe(50);

        // Remaining friction should stop at 0, not reverse into negative
        player.handleInput(createMockInput([]), 0.1);
        expect(player.vx).toBe(0);
    });

    it('jumps on initial press when grounded and prevents pogo-sticking when held', () => {
        const player = new Player({ jumpForce: -640 });
        player.isGrounded = true;

        // Frame 1: press JUMP -> jumps
        player.handleInput(createMockInput(['JUMP']), 0.016);
        expect(player.vy).toBe(-640);
        expect(player.isGrounded).toBe(false);

        // Frame 2: player lands while still holding JUMP -> should NOT auto-jump again
        player.isGrounded = true;
        player.vy = 0;
        player.handleInput(createMockInput(['JUMP']), 0.016);
        expect(player.vy).toBe(0);
    });

    it('cuts upward velocity when JUMP is released mid-air (variable jump height)', () => {
        const player = new Player({ jumpForce: -640, jumpCutMultiplier: 0.5 });
        player.isGrounded = true;

        // Frame 1: press JUMP
        player.handleInput(createMockInput(['JUMP']), 0.016);
        expect(player.vy).toBe(-640);

        // Frame 2: release JUMP while still rising -> upward velocity is halved
        player.handleInput(createMockInput([]), 0.016);
        expect(player.vy).toBe(-320);
    });

    it('crouches when holding DOWN on the ground and decelerates horizontally', () => {
        const player = new Player({ x: 50, y: 100 });
        player.isGrounded = true;
        player.vx = 180;

        const downInput = { isActionActive: (a) => a === 'DOWN' };
        player.handleInput(downInput, 0.05);

        expect(player.isCrouching).toBe(true);
        expect(player.vx).toBeLessThan(180);

        player.isGrounded = false;
        player.handleInput(downInput, 0.05);
        expect(player.isCrouching).toBe(false);
    });
});