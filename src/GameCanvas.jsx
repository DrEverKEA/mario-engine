import { useRef, useEffect } from "react";
import { GameLoop } from "./engine/core/GameLoop";
import { InputHandler } from "./engine/input/InputHandler";
import { World } from "./engine/core/World";
import level1Data from "./games/smb1/levels/level1-1.json";
import level2Data from "./games/smb1/levels/level1-2.json";
import level3Data from "./games/smb1/levels/level1-3.json";
import { createProceduralAtlas } from "./games/smb1/sprites/createProceduralAtlas";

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
    const world = new World({
      levels: [level1Data, level2Data, level3Data],
      viewportWidth: canvas.width,
      viewportHeight: canvas.height,
      spriteSheet: createProceduralAtlas(),
      showTitleScreen: true,
    });

    const loop = new GameLoop(
      (dt) => world.update(input, dt),
      () => world.render(ctx, canvas.width, canvas.height),
    );
    loop.start();

    return () => {
      world.sound.stopBgm();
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
