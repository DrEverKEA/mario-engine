import { useRef, useEffect } from "react";
import { GameLoop } from "./engine/core/GameLoop";
import { InputHandler } from "./engine/input/InputHandler";
import { PhysicsEngine } from "./engine/physics/PhysicsEngine";
import { Player } from "./engine/entities/Player";
import { Goomba } from "./engine/entities/Goomba";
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

    // Spawn prototype enemies
    const enemies = [
      new Goomba({ x: 420, y: 480 }),
      new Goomba({ x: 820, y: 480 }),
    ];

    const camera = new Camera({
      viewportWidth: canvas.width,
      viewportHeight: canvas.height,
      worldWidth: tileMap.cols * tileMap.tileSize,
      worldHeight: tileMap.rows * tileMap.tileSize,
      allowScrollBack: true,
    });

    /**
     * Updates player, enemies, tile interactions, and entity-vs-entity collisions.
     * @param {number} dt - Delta time in seconds.
     */
    const update = (dt) => {
      player.handleInput(input, dt);
      physics.applyPhysics(player, dt, tileMap, ({ tile, side }) => {
        if (side === "bottom") {
          tileMap.bumpTile(tile.col, tile.row);

          // Defeat any enemy standing directly on top of the bumped tile
          for (const enemy of enemies) {
            if (!enemy.isAlive) continue;
            const onTileX =
              enemy.x + enemy.width > tile.left && enemy.x < tile.right;
            const onTileY = Math.abs(enemy.y + enemy.height - tile.top) <= 4;
            if (onTileX && onTileY) {
              enemy.defeat();
            }
          }
        }
      });

      // Update enemies and check Player-vs-Enemy collisions
      for (const enemy of enemies) {
        if (!enemy.isAlive) continue;

        enemy.update();
        physics.applyPhysics(enemy, dt, tileMap, ({ side }) => {
          if (side === "left" || side === "right") {
            enemy.reverseDirection();
          }
        });

        if (physics.checkAABBOverlap(player, enemy)) {
          const isStomp =
            player.vy > 0 &&
            player.y + player.height - player.vy * dt <=
              enemy.y + enemy.height * 0.5;

          if (isStomp) {
            enemy.defeat();
            player.vy = -420; // Classic Mario stomp bounce
          } else {
            // Side hit: reset player to start for now (will trigger PowerUp/Lives state later)
            player.x = 60;
            player.y = 100;
            player.vx = 0;
            player.vy = 0;
          }
        }
      }

      camera.follow(player);
    };

    /**
     * Draws the level tiles, active enemies, and player shifted by camera offset.
     */
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.translate(-Math.round(camera.x), -Math.round(camera.y));

      tileMap.render(ctx);
      for (const enemy of enemies) {
        if (enemy.isAlive) {
          enemy.render(ctx);
        }
      }
      player.render(ctx);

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
