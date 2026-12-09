import { useRef, useEffect } from "react";
import { GameLoop } from "./engine/core/GameLoop";
import { InputHandler } from "./engine/input/InputHandler";
import { PhysicsEngine } from "./engine/physics/PhysicsEngine";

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

    // Initialize physics with SMB1-style baseline constants
    const physics = new PhysicsEngine({
      gravity: 1600,
      maxFallSpeed: 800,
    });

    // Temporary ground level (Y coordinate from the top of the 600px canvas)
    const floorY = 520;

    // Temporary player state (will move to an Entity/Physics class next)
    const player = {
      x: 50,
      y: 100,
      width: 32,
      height: 32,
      vx: 0,
      vy: 0,
      speed: 250, // Pixels per SECOND (thanks to Delta Time!)
      jumpForce: -620, // Negative because UP is negative on HTML5 Canvas
      isGrounded: false,
    };

    /**
     * Updates game state based on elapsed time.
     * @param {number} dt - Delta time in seconds.
     */
    const update = (dt) => {
      // 1. Horizontal movement sets horizontal velocity (vx)
      if (input.isActionActive("RIGHT")) {
        player.vx = player.speed;
      }
      else if (input.isActionActive("LEFT")) {
        player.vx = -player.speed;
      } else {
        player.vx = 0;
      }

      // 2. Jumping: only allowed if Mario is standing on solid ground
      if (input.isActionActive("JUMP") && player.isGrounded) {
        player.vy = player.jumpForce;
        player.isGrounded = false;
      }

      // 3. Let the PhysicsEngine calculate gravity, movement, and floor collision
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
