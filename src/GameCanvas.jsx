import { useRef, useEffect } from "react";
import { GameLoop } from "./engine/core/GameLoop";
import { InputHandler } from "./engine/input/InputHandler";
import { PhysicsEngine } from "./engine/physics/PhysicsEngine";
import { Player } from "./engine/entities/Player";
import { TileMap } from "./engine/level/TileMap";
import { Camera } from "./engine/renderer/Camera";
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
    const camera = new Camera({
      viewportWidth: canvas.width,
      viewportHeight: canvas.height,
      worldWidth: tileMap.cols * tileMap.tileSize,
      worldHeight: tileMap.rows * tileMap.tileSize,
      allowScrollBack: true,
    });

    /**
     * Updates game state based on player input, AABB physics, and camera tracking.
     * @param {number} dt - Delta time in seconds.
     */
    const update = (dt) => {
      player.handleInput(input, dt);
      physics.applyPhysics(player, dt, tileMap, ({ tile, side }) => {
        if (side === "bottom") {
          tileMap.bumpTile(tile.col, tile.row);
        }
      });
      camera.follow(player);
    };

    /**
     * Draws the level tiles and entities shifted by the current camera offset.
     */
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Shift the canvas origin by the negative camera offset
      ctx.save();
      ctx.translate(-Math.round(camera.x), -Math.round(camera.y));

      tileMap.render(ctx);
      player.render(ctx);

      // Restore the origin so future HUD/UI elements stay fixed on screen
      ctx.restore();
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
