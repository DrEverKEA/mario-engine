import { describe, it, expect } from 'vitest';
import { InputHandler } from './InputHandler';

describe('InputHandler', () => {
    it('activates and releases virtual touch actions independently of keyboard state', () => {
        const input = new InputHandler();
        expect(input.isActionActive('JUMP')).toBe(false);

        input.setVirtualAction('JUMP', true);
        expect(input.isActionActive('JUMP')).toBe(true);

        input.setVirtualAction('JUMP', false);
        expect(input.isActionActive('JUMP')).toBe(false);

        input.setVirtualAction('RIGHT', true);
        input.clearVirtualActions();
        expect(input.isActionActive('RIGHT')).toBe(false);
    });
});