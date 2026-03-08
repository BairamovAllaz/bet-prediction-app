export default function Navbar() {
    return (
      <nav
        style={{
          background: "#0d0b2a",
          borderBottom: "1px solid #1e1b4b",
          padding: "0 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 60,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: "linear-gradient(135deg, #7c3aed, #ec4899)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 16,
            }}
          >
            ⚽
          </div>
          <span
            style={{
              fontFamily: "'Orbitron', monospace",
              fontSize: 15,
              fontWeight: 900,
              color: "#fff",
              letterSpacing: 1,
            }}
          >
            PRED<span style={{ color: "#7c3aed" }}>IQ</span>
          </span>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            style={{
              padding: "7px 18px",
              borderRadius: 9,
              background: "transparent",
              border: "1px solid #7c3aed",
              color: "#7c3aed",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Login
          </button>
          <button
            style={{
              padding: "7px 18px",
              borderRadius: 9,
              background: "linear-gradient(135deg, #7c3aed, #ec4899)",
              border: "none",
              color: "#fff",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Join Free
          </button>
        </div>
      </nav>
    );
}