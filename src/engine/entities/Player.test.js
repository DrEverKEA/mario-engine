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
    it('moves right when RIGHT action is active', () => {
        const player = new Player({ speed: 250 });
        player.handleInput(createMockInput(['RIGHT']));
        expect(player.vx).toBe(250);
    });

    it('moves left when LEFT action is active', () => {
        const player = new Player({ speed: 250 });
        player.handleInput(createMockInput(['LEFT']));
        expect(player.vx).toBe(-250);
    });

    it('stops horizontal movement when no directional key is active', () => {
        const player = new Player({ speed: 250 });
        player.vx = 250;
        player.handleInput(createMockInput([]));
        expect(player.vx).toBe(0);
    });

    it('jumps only when grounded', () => {
        const player = new Player({ jumpForce: -620 });
        player.isGrounded = true;

        player.handleInput(createMockInput(['JUMP']));
        expect(player.vy).toBe(-620);
        expect(player.isGrounded).toBe(false);
    });

    it('cannot double-jump while already in mid-air', () => {
        const player = new Player({ jumpForce: -620 });
        player.isGrounded = false;
        player.vy = 100; // Currently falling

        player.handleInput(createMockInput(['JUMP']));
        expect(player.vy).toBe(100); // Unchanged
    });
});