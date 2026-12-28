import { describe, it, expect, vi } from 'vitest';
import { SpriteSheet } from './SpriteSheet';

describe('SpriteSheet', () => {
    it('registers named sprite regions and draws them via ctx.drawImage', () => {
        const fakeImage = { width: 64, height: 64 };
        const sheet = new SpriteSheet(fakeImage);
        sheet.define('mario_idle', 0, 0, 16, 16);

        const mockCtx = {
            save: vi.fn(),
            restore: vi.fn(),
            translate: vi.fn(),
            scale: vi.fn(),
            drawImage: vi.fn(),
            imageSmoothingEnabled: true,
        };

        expect(sheet.has('mario_idle')).toBe(true);
        sheet.draw('mario_idle', mockCtx, 100, 200, 32, 32, false);

        expect(mockCtx.drawImage).toHaveBeenCalledWith(
            fakeImage,
            0,
            0,
            16,
            16,
            100,
            200,
            32,
            32
        );
    });

    it('flips the canvas horizontally when flipX is true', () => {
        const fakeImage = { width: 64, height: 64 };
        const sheet = new SpriteSheet(fakeImage);
        sheet.define('mario_idle', 0, 0, 16, 16);

        const mockCtx = {
            save: vi.fn(),
            restore: vi.fn(),
            translate: vi.fn(),
            scale: vi.fn(),
            drawImage: vi.fn(),
            imageSmoothingEnabled: true,
        };

        sheet.draw('mario_idle', mockCtx, 100, 200, 32, 32, true);

        expect(mockCtx.translate).toHaveBeenCalledWith(132, 200);
        expect(mockCtx.scale).toHaveBeenCalledWith(-1, 1);
        expect(mockCtx.drawImage).toHaveBeenCalledWith(
            fakeImage,
            0,
            0,
            16,
            16,
            0,
            0,
            32,
            32
        );
    });
});