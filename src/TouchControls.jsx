const buttonBase = {
  userSelect: "none",
  WebkitUserSelect: "none",
  touchAction: "none",
  border: "2px solid rgba(255, 255, 255, 0.35)",
  color: "#FFFFFF",
  fontFamily: "monospace",
  fontWeight: "bold",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

function ActionButton({ label, action, onAction, style }) {
  const press = (e) => {
    e.preventDefault();
    onAction(action, true);
  };
  const release = (e) => {
    e.preventDefault();
    onAction(action, false);
  };

  return (
    <button
      type="button"
      aria-label={action}
      onPointerDown={press}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      style={{ ...buttonBase, ...style }}
    >
      {label}
    </button>
  );
}

export function TouchControls({ onAction }) {
  return (
    <div
      style={{
        width: "100%",
        maxWidth: "800px",
        marginTop: "12px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "12px",
        padding: "0 8px",
        boxSizing: "border-box",
        touchAction: "none",
      }}
    >
      {/* Left: D-Pad */}
      <div style={{ display: "flex", gap: "10px" }}>
        <ActionButton
          label="◀"
          action="LEFT"
          onAction={onAction}
          style={{
            width: "64px",
            height: "64px",
            borderRadius: "12px",
            background: "#333",
            fontSize: "24px",
          }}
        />
        <ActionButton
          label="▶"
          action="RIGHT"
          onAction={onAction}
          style={{
            width: "64px",
            height: "64px",
            borderRadius: "12px",
            background: "#333",
            fontSize: "24px",
          }}
        />
        <ActionButton
          label="▼"
          action="DOWN"
          onAction={onAction}
          style={{
            width: "64px",
            height: "64px",
            borderRadius: "12px",
            background: "#333",
            fontSize: "24px",
          }}
        />
      </div>

      {/* Center: Utility */}
      <div
        style={{
          display: "flex",
          gap: "8px",
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        <ActionButton
          label="START"
          action="RESTART"
          onAction={onAction}
          style={{
            padding: "8px 12px",
            borderRadius: "8px",
            background: "#444",
            fontSize: "12px",
          }}
        />
        <ActionButton
          label="PAUSE"
          action="PAUSE"
          onAction={onAction}
          style={{
            padding: "8px 12px",
            borderRadius: "8px",
            background: "#444",
            fontSize: "12px",
          }}
        />
        <ActionButton
          label="MUTE"
          action="MUTE"
          onAction={onAction}
          style={{
            padding: "8px 12px",
            borderRadius: "8px",
            background: "#444",
            fontSize: "12px",
          }}
        />
      </div>

      {/* Right: Action Buttons */}
      <div style={{ display: "flex", gap: "10px" }}>
        <ActionButton
          label="FIRE"
          action="FIRE"
          onAction={onAction}
          style={{
            width: "64px",
            height: "64px",
            borderRadius: "50%",
            background: "#D9534F",
            fontSize: "14px",
          }}
        />
        <ActionButton
          label="JUMP"
          action="JUMP"
          onAction={onAction}
          style={{
            width: "64px",
            height: "64px",
            borderRadius: "50%",
            background: "#2E8B57",
            fontSize: "14px",
          }}
        />
      </div>
    </div>
  );
}
