export default function Header({ matches }) {
  return (
    <div style={{ marginBottom: 28, animation: "fadeIn 0.5s ease" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 10,
        }}
      >
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: "#10b981",
            animation: "pulse 2s infinite",
          }}
        />
        <span
          style={{
            fontSize: 11,
            color: "#10b981",
            fontWeight: 700,
            letterSpacing: 1,
          }}
        >
          AI PREDICTIONS LIVE
        </span>
      </div>
      <h1
        style={{
          fontSize: 32,
          fontWeight: 800,
          color: "#fff",
          marginBottom: 6,
        }}
      >
        Today's Football Predictions
      </h1>
      <p style={{ fontSize: 14, color: "#6b7280" }}>
        Click any match to see full AI analysis · {matches.length} matches
        analyzed
      </p>
    </div>
  );
}
