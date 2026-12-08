import { useRef, useEffect } from "react";
import { GameLoop } from "./engine/core/GameLoop";
import { InputHandler } from "./engine/input/InputHandler";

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

    // Temporary player state (will move to an Entity/Physics class next)
    const player = {
      x: 50,
      y: 450,
      width: 32,
      height: 32,
      speed: 250, // Pixels per SECOND (thanks to Delta Time!)
    };

    /**
     * Updates game state based on elapsed time.
     * @param {number} dt - Delta time in seconds.
     */
    const update = (dt) => {
      if (input.isActionActive("RIGHT")) {
        player.x += player.speed * dt;
      }
      if (input.isActionActive("LEFT")) {
        player.x -= player.speed * dt;
      }
    };

    /**
     * Draws the current game state to the 2D canvas.
     */
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Mario's hitbox
      ctx.fillStyle = "red";
      ctx.fillRect(player.x, player.y, player.width, player.height);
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
