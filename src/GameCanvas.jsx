import { useRef, useEffect } from "react";
import { GameLoop } from "./engine/core/GameLoop";
import { InputHandler } from "./engine/input/InputHandler";
import { PhysicsEngine } from "./engine/physics/PhysicsEngine";
import { Player } from "./engine/entities/Player";
import { TileMap } from "./engine/level/TileMap";
import level1Data from "./games/smb1/levels/level1-1.json";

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
      gravity: 1600,
      maxFallSpeed: 800,
    });
    const tileMap = new TileMap(level1Data);
    const player = new Player({ x: 60, y: 100 });

    /**
     * Updates game state based on player input and AABB physics.
     * @param {number} dt - Delta time in seconds.
     */
    const update = (dt) => {
      player.handleInput(input, dt);
      physics.applyPhysics(player, dt, tileMap);
    };

    /**
     * Draws the level tiles and entities to the 2D canvas.
     */
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      tileMap.render(ctx);
      player.render(ctx);
    };

    const loop = new GameLoop(update, render);
    loop.start();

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
