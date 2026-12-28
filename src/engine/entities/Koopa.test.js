import { describe, it, expect } from 'vitest';
import { Koopa } from './Koopa';

describe('Koopa', () => {
    it('transitions cleanly from walking to shell_idle to shell_sliding', () => {
        const koopa = new Koopa({ x: 100, y: 100 });
        expect(koopa.state).toBe('walking');

        koopa.update(0.016);
        expect(koopa.vx).toBeLessThan(0);

        koopa.enterShell();
        expect(koopa.state).toBe('shell_idle');
        expect(koopa.height).toBe(32);
        expect(koopa.vx).toBe(0);

        koopa.kick(1);
        expect(koopa.state).toBe('shell_sliding');
        expect(koopa.vx).toBeGreaterThan(200);
    });
});