import { useRef, useEffect } from "react";
import { GameLoop } from "./engine/core/GameLoop";
import { InputHandler } from "./engine/input/InputHandler";
import { World } from "./engine/core/World";
import level1Data from "./games/smb1/levels/level1-1.json";
import level2Data from "./games/smb1/levels/level1-2.json";
import level3Data from "./games/smb1/levels/level1-3.json";
import level4Data from "./games/smb1/levels/level1-4.json";
import { createProceduralAtlas } from "./games/smb1/sprites/createProceduralAtlas";
import { TouchControls } from "./TouchControls";

/**
 * React bridge component that mounts the HTML5 Canvas and initializes
 * the decoupled engine modules.
 *
 * @returns {JSX.Element} The responsive game canvas.
 */
export default function GameCanvas() {
  const canvasRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const input = new InputHandler();
    inputRef.current = input;
    const world = new World({
      levels: [level1Data, level2Data, level3Data, level4Data],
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
      inputRef.current = null;
    };
  }, []);

  const handleTouchAction = (action, isActive) => {
    inputRef.current?.setVirtualAction(action, isActive);
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
      }}
    >
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        style={{
          width: "100%",
          maxWidth: "800px",
          height: "auto",
          display: "block",
        }}
      />
      <TouchControls onAction={handleTouchAction} />
    </div>
  );
}
