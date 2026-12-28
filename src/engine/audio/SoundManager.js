/**
 * Synthesizes retro 8-bit sound effects using the Web Audio API.
 * Gracefully no-ops in headless environments (e.g., Vitest/Node) and supports muting.
 */
export class SoundManager {
    constructor() {
        /** @type {AudioContext | null} */
        this.ctx = null;

        /** @type {boolean} */
        this.isMuted = false;
    }

    /**
     * Toggles audio mute on/off.
     */
    toggleMute() {
        this.isMuted = !this.isMuted;
    }

    /**
     * Lazily initializes and resumes the browser's AudioContext.
     *
     * @returns {AudioContext | null}
     * @private
     */
    _getContext() {
        if (this.isMuted) return null;

        const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!AudioCtx) return null;

        if (!this.ctx) {
            this.ctx = new AudioCtx();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
        return this.ctx;
    }

    /**
     * Helper to schedule a single oscillator tone with a quick fade-out envelope.
     *
     * @param {AudioContext} ctx
     * @param {Object} opts
     * @param {OscillatorType} opts.type - 'square' | 'triangle' | 'sawtooth' | 'sine'
     * @param {number} opts.startFreq - Starting frequency in Hz.
     * @param {number} [opts.endFreq] - Optional ending frequency for pitch sweeps.
     * @param {number} opts.duration - Duration in seconds.
     * @param {number} [opts.delay=0] - Start delay in seconds.
     * @param {number} [opts.volume=0.12] - Peak gain (0.0 to 1.0).
     * @private
     */
    _playTone(ctx, { type, startFreq, endFreq, duration, delay = 0, volume = 0.12 }) {
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(startFreq, now);
        if (endFreq !== undefined) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
        }

        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + duration);
    }

    /**
     * Plays a named 8-bit sound effect.
     *
     * @param {'jump' | 'coin' | 'stomp' | 'powerUp' | 'brickBreak' | 'damage' | 'pause' | 'gameOver' | 'levelComplete'} name
     */
    play(name) {
        const ctx = this._getContext();
        if (!ctx) return;

        switch (name) {
            case 'jump':
                this._playTone(ctx, { type: 'square', startFreq: 180, endFreq: 520, duration: 0.14 });
                break;

            case 'coin':
                this._playTone(ctx, { type: 'square', startFreq: 988, duration: 0.08, delay: 0 });
                this._playTone(ctx, { type: 'square', startFreq: 1319, duration: 0.22, delay: 0.08 });
                break;

            case 'stomp':
                this._playTone(ctx, { type: 'triangle', startFreq: 260, endFreq: 70, duration: 0.12, volume: 0.2 });
                break;

            case 'powerUp':
                [523, 659, 784, 1046].forEach((freq, i) => {
                    this._playTone(ctx, { type: 'square', startFreq: freq, duration: 0.08, delay: i * 0.07 });
                });
                break;

            case 'fireball':
                this._playTone(ctx, { type: 'sawtooth', startFreq: 720, endFreq: 220, duration: 0.09, volume: 0.14 });
                break;

            case 'brickBreak':
                this._playTone(ctx, { type: 'sawtooth', startFreq: 150, endFreq: 50, duration: 0.12, volume: 0.16 });
                break;

            case 'damage':
                this._playTone(ctx, { type: 'square', startFreq: 340, endFreq: 120, duration: 0.22 });
                break;

            case 'pause':
                this._playTone(ctx, { type: 'square', startFreq: 660, duration: 0.06, delay: 0 });
                this._playTone(ctx, { type: 'square', startFreq: 520, duration: 0.06, delay: 0.06 });
                break;

            case 'gameOver':
                [392, 349, 330, 262].forEach((freq, i) => {
                    this._playTone(ctx, { type: 'square', startFreq: freq, duration: 0.18, delay: i * 0.18 });
                });
                break;

            case 'levelComplete':
                [523, 659, 784, 1046, 1319].forEach((freq, i) => {
                    this._playTone(ctx, { type: 'square', startFreq: freq, duration: 0.14, delay: i * 0.11 });
                });
                break;

            default:
                break;
        }
    }
}