/**
 * Tracks currently pressed keyboard keys and maps them to abstract game actions.
 */
export class InputHandler {
    constructor() {
        /** @type {Set<string>} Stores the exact keyboard codes currently held down */
        this.activeKeys = new Set();

        /**
         * Maps abstract game actions to one or more physical KeyboardEvent.code values.
         * @type {Object<string, string[]>}
         */
        this.keyMap = {
            LEFT: ['ArrowLeft', 'KeyA'],
            RIGHT: ['ArrowRight', 'KeyD'],
            DOWN: ['ArrowDown', 'KeyS'],
            JUMP: ['Space', 'ArrowUp', 'KeyW'],
            PAUSE: ['KeyP', 'Escape'],
            RESTART: ['KeyR', 'Enter'],
            MUTE: ['KeyM'],
            FIRE: ['KeyF', 'ShiftLeft', 'ShiftRight'],
        };

        // Bind listeners to the browser window
        window.addEventListener('keydown', this._handleKeyDown);
        window.addEventListener('keyup', this._handleKeyUp);

        /** @type {Set<string>} Actions currently held via on-screen touch controls */
        this.virtualActions = new Set();
    }

    /**
       * Handles keydown events, registers the key as active, and prevents
       * default browser behaviors (like page scrolling on Space/Arrow keys).
       *
       * @param {KeyboardEvent} event
       * @private
       */
    _handleKeyDown = (event) => {
        // Check if the pressed key is used by any of our game actions
        const isGameKey = Object.values(this.keyMap).some((keys) =>
            keys.includes(event.code)
        );

        if (isGameKey) {
            event.preventDefault();
        }

        this.activeKeys.add(event.code);
    };

    /**
     * @param {KeyboardEvent} event
     * @private
     */
    _handleKeyUp = (event) => {
        this.activeKeys.delete(event.code);
    };

    /**
     * Checks if a given abstract game action is currently active.
     *
     * @param {'LEFT' | 'RIGHT' | 'JUMP'} action - The action name to check.
     * @returns {boolean} True if any key mapped to the action is pressed.
     */
    isActionActive(action) {
        const mappedKeys = this.keyMap[action];
        if (!mappedKeys) return false;
        if (this.virtualActions.has(action)) return true;
        return mappedKeys.some((code) => this.activeKeys.has(code));
    }

    /**
     * Removes window event listeners to prevent memory leaks when the component unmounts.
     */
    destroy() {
        window.removeEventListener('keydown', this._handleKeyDown);
        window.removeEventListener('keyup', this._handleKeyUp);
    }

    /**
     * Sets or releases a virtual input action (e.g., from on-screen touch controls).
     *
     * @param {string} action - Action name ('LEFT', 'RIGHT', 'JUMP', 'FIRE', etc.)
     * @param {boolean} isActive
     */
    setVirtualAction(action, isActive) {
        if (isActive) {
            this.virtualActions.add(action);
        } else {
            this.virtualActions.delete(action);
        }
    }

    clearVirtualActions() {
        this.virtualActions.clear();
    }
}