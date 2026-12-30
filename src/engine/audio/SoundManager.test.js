import { describe, it, expect } from 'vitest';
import { SoundManager } from './SoundManager';

describe('SoundManager', () => {
    it('toggles mute state cleanly', () => {
        const sound = new SoundManager();
        expect(sound.isMuted).toBe(false);

        sound.toggleMute();
        expect(sound.isMuted).toBe(true);

        sound.toggleMute();
        expect(sound.isMuted).toBe(false);
    });

    it('safely no-ops when AudioContext is unavailable (headless test environment)', () => {
        const sound = new SoundManager();
        expect(() => sound.play('jump')).not.toThrow();
        expect(() => sound.play('coin')).not.toThrow();
        expect(() => sound.play('levelComplete')).not.toThrow();
    });

    it('tracks BGM playing state cleanly with startBgm and stopBgm', () => {
        const sound = new SoundManager();

        expect(sound.isBgmPlaying).toBe(false);

        sound.startBgm();
        expect(sound.isBgmPlaying).toBe(true);

        sound.stopBgm();
        expect(sound.isBgmPlaying).toBe(false);
    });
});