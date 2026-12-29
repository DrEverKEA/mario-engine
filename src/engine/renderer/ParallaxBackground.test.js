import { describe, it, expect, vi } from 'vitest';
import { ParallaxBackground } from './ParallaxBackground';

describe('ParallaxBackground', () => {
    it('calculates screen X using the layer scrollFactor', () => {
        const bg = new ParallaxBackground();
        expect(bg.getScreenX(200, 100, 0.2)).toBe(180);
        expect(bg.getScreenX(200, 100, 0.5)).toBe(150);
        expect(bg.getScreenX(200, 100, 1.0)).toBe(100);
    });

    it('draws visible scenery items and culls off-screen items', () => {
        const bg = new ParallaxBackground([
            {
                scrollFactor: 0.5,
                items: [
                    { sprite: 'scenery_cloud', x: 100, y: 50, width: 80, height: 40 },
                    { sprite: 'scenery_cloud', x: 2000, y: 50, width: 80, height: 40 }, // off-screen
                ],
            },
        ]);

        const mockSheet = {
            has: vi.fn(() => true),
            draw: vi.fn(),
        };

        bg.render({}, 100, 800, mockSheet);

        expect(mockSheet.draw).toHaveBeenCalledTimes(1);
        expect(mockSheet.draw).toHaveBeenCalledWith('scenery_cloud', {}, 50, 50, 80, 40);
    });
});