import { useRef, useEffect } from "react";
import { GameLoop } from "./engine/core/GameLoop";
import { InputHandler } from "./engine/input/InputHandler";
import { PhysicsEngine } from "./engine/physics/PhysicsEngine";
import { Player } from "./engine/entities/Player";

/**
 * React bridge component that mounts the HTML5 Canvas and initializes
 * the decoupled engine modules.
 *
 * @returns {JSX.Element} The responsive game canvas.
 */
export default function GameCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const input = new InputHandler();
    const physics = new PhysicsEngine({
      // Initialize physics with SMB1-style baseline constants
      gravity: 1600,
      maxFallSpeed: 800,
    });

    const floorY = 520; // Temporary ground level (Y coordinate from the top of the 600px canvas)
    const player = new Player({ x: 50, y: 100 });

    /**
     * Updates game state based on player input and physics.
     * @param {number} dt - Delta time in seconds.
     */
    const update = (dt) => {
      player.handleInput(input);
      physics.applyPhysics(player, dt, floorY);
    };

    /**
     * Draws the current game state to the 2D canvas.
     */
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw the solid floor (brown ground block)
      ctx.fillStyle = "#8B4513";
      ctx.fillRect(0, floorY, canvas.width, canvas.height - floorY);

      // Draw the player
      player.render(ctx);
    };

    const loop = new GameLoop(update, render);
    loop.start();

    // Cleanup both the loop and keyboard listeners on unmount
    return () => {
      loop.stop();
      input.destroy();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={600}
      style={{
        backgroundColor: "#5C94FC",
        display: "block",
        maxWidth: "100%",
        maxHeight: "100%",
        objectFit: "contain",
        imageRendering: "pixelated",
      }}
    />
  );
}
