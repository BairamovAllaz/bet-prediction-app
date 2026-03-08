
function ConfidenceBar({ home, draw, away }) {
  return (
    <div>
      <div
        style={{
          display: "flex",
          gap: 3,
          height: 5,
          borderRadius: 4,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${home}%`,
            background: "linear-gradient(90deg,#10b981,#059669)",
            transition: "width 1s ease",
          }}
        />
        <div
          style={{
            width: `${draw}%`,
            background: "#f59e0b",
            transition: "width 1s ease",
          }}
        />
        <div
          style={{
            width: `${away}%`,
            background: "#ef4444",
            transition: "width 1s ease",
          }}
        />
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 5,
          fontSize: 10,
          color: "#6b7280",
        }}
      >
        <span style={{ color: "#10b981" }}>H {home}%</span>
        <span style={{ color: "#f59e0b" }}>D {draw}%</span>
        <span style={{ color: "#ef4444" }}>A {away}%</span>
      </div>
    </div>
  );
}

export default ConfidenceBar;