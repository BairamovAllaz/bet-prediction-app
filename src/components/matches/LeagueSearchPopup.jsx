import { useState, useEffect, useRef } from "react";
function LeagueSearchPopup({ leagues, onSelect, onClose, BIG_LEAGUES }) {
  const [search, setSearch] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const filtered = leagues.filter(l =>
    l.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.7)",
          zIndex: 200,
          backdropFilter: "blur(4px)",
        }}
      />

      {/* Popup */}
      <div
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          background: "#13103a",
          border: "1px solid #2d2a5e",
          borderRadius: 16,
          width: 420,
          maxHeight: 520,
          zIndex: 201,
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 24px 64px rgba(0,0,0,0.6)",
          animation: "popupIn 0.2s ease",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "18px 20px 14px",
            borderBottom: "1px solid #1e1b4b",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 14,
            }}
          >
            <span style={{ fontWeight: 700, color: "#fff", fontSize: 15 }}>
              🔍 Search Leagues
            </span>
            <button
              onClick={onClose}
              style={{
                background: "none",
                border: "none",
                color: "#6b7280",
                fontSize: 20,
                cursor: "pointer",
                lineHeight: 1,
              }}
            >
              ×
            </button>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "#0a0820",
              border: "1px solid #2d2a5e",
              borderRadius: 10,
              padding: "10px 14px",
            }}
          >
            <span style={{ color: "#6b7280" }}>🔍</span>
            <input
              ref={inputRef}
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search any league..."
              style={{
                background: "transparent",
                border: "none",
                outline: "none",
                color: "#e2e8f0",
                fontSize: 14,
                width: "100%",
              }}
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                style={{
                  background: "none",
                  border: "none",
                  color: "#6b7280",
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        <div style={{ overflowY: "auto", padding: "10px 12px 14px" }}>
          {/* All option */}
          <button
            onClick={() => {
              onSelect("All");
              onClose();
            }}
            style={{
              width: "100%",
              padding: "10px 14px",
              borderRadius: 9,
              border: "1px solid #2d2a5e",
              background: "#0f0c2e",
              color: "#a78bfa",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              textAlign: "left",
              marginBottom: 8,
              transition: "all 0.2s",
            }}
          >
            🌍 All Leagues ({leagues.length})
          </button>

          {filtered.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "24px 0",
                color: "#6b7280",
                fontSize: 13,
              }}
            >
              No leagues found
            </div>
          ) : (
            filtered.map(league => (
              <button
                key={league}
                onClick={() => {
                  onSelect(league);
                  onClose();
                }}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 9,
                  background: "transparent",
                  border: "1px solid transparent",
                  color: BIG_LEAGUES.includes(league) ? "#e2e8f0" : "#9ca3af",
                  fontSize: 13,
                  fontWeight: BIG_LEAGUES.includes(league) ? 600 : 400,
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "all 0.15s",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = "#1e1b4b";
                  e.currentTarget.style.borderColor = "#2d2a5e";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.borderColor = "transparent";
                }}
              >
                <span>⚽ {league}</span>
                {BIG_LEAGUES.includes(league) && (
                  <span
                    style={{
                      fontSize: 9,
                      background: "rgba(124,58,237,0.2)",
                      color: "#a78bfa",
                      padding: "2px 7px",
                      borderRadius: 10,
                      fontWeight: 700,
                    }}
                  >
                    TOP 5
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </>
  );
}


export default LeagueSearchPopup;