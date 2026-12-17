import { describe, it, expect } from 'vitest';
import { Camera } from './Camera';

describe('Camera', () => {
    it('centers horizontally on the target within world bounds', () => {
        const camera = new Camera({
            viewportWidth: 800,
            viewportHeight: 600,
            worldWidth: 2000,
            worldHeight: 600,
        });

        // Target center is at 1016 -> camera.x should be 1016 - 400 = 616
        camera.follow({ x: 1000, y: 400, width: 32, height: 32 });
        expect(camera.x).toBe(616);
        expect(camera.y).toBe(0);
    });

    it('clamps to 0 at the left edge of the level', () => {
        const camera = new Camera({
            viewportWidth: 800,
            viewportHeight: 600,
            worldWidth: 2000,
            worldHeight: 600,
        });

        camera.follow({ x: 50, y: 400, width: 32, height: 32 });
        expect(camera.x).toBe(0);
    });

    it('clamps to worldWidth - viewportWidth at the right edge of the level', () => {
        const camera = new Camera({
            viewportWidth: 800,
            viewportHeight: 600,
            worldWidth: 2000,
            worldHeight: 600,
        });

        camera.follow({ x: 1900, y: 400, width: 32, height: 32 });
        expect(camera.x).toBe(1200);
    });

    it('prevents scrolling backward when allowScrollBack is false (SMB1 mode)', () => {
        const camera = new Camera({
            viewportWidth: 800,
            viewportHeight: 600,
            worldWidth: 2000,
            worldHeight: 600,
            allowScrollBack: false,
        });

        // Scroll forward to x = 616
        camera.follow({ x: 1000, y: 400, width: 32, height: 32 });
        expect(camera.x).toBe(616);

        // Move player left -> camera stays locked at 616
        camera.follow({ x: 700, y: 400, width: 32, height: 32 });
        expect(camera.x).toBe(616);
    });
});