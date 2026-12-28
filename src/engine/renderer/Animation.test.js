import { describe, it, expect } from 'vitest';
import { Animation } from './Animation';

describe('Animation', () => {
    it('cycles through frames and loops back to frame 0', () => {
        const anim = new Animation(['walk_1', 'walk_2', 'walk_3'], 0.1, true);

        expect(anim.getCurrentFrame()).toBe('walk_1');

        anim.update(0.1);
        expect(anim.getCurrentFrame()).toBe('walk_2');

        anim.update(0.1);
        expect(anim.getCurrentFrame()).toBe('walk_3');

        anim.update(0.1);
        expect(anim.getCurrentFrame()).toBe('walk_1');
    });

    it('holds on the last frame when loop is false', () => {
        const anim = new Animation(['a', 'b'], 0.1, false);

        anim.update(0.1);
        expect(anim.getCurrentFrame()).toBe('b');

        anim.update(0.5);
        expect(anim.getCurrentFrame()).toBe('b');
    });

    it('resets back to the first frame', () => {
        const anim = new Animation(['a', 'b'], 0.1, true);
        anim.update(0.1);
        expect(anim.getCurrentFrame()).toBe('b');

        anim.reset();
        expect(anim.getCurrentFrame()).toBe('a');
    });
});