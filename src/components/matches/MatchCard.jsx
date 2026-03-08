import { useState, useEffect , useMemo   } from "react";
import ConfidenceBar from "./ConfidenceBar";
function MatchCard({ match, index }) {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [loadingPred, setLoadingPred] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), index * 100);
    return () => clearTimeout(t);
  }, [index]);

  const fetchPrediction = async () => {
    if (prediction) {
      setExpanded(!expanded);
      return;
    }
    setExpanded(true);
    setLoadingPred(true);
    try {
      const res = await fetch("/api/prediction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fixture: match }),
      });
      const data = await res.json();
      console.log("Prediction response:", data);
      if (data.success) setPrediction(data.prediction);
    } catch (err) {
      console.error("Prediction error:", err);
    } finally {
      setLoadingPred(false);
    }
  };

  const pred = prediction;
  const pickColor = !pred
    ? "#7c3aed"
    : pred.prediction === "Home Win"
      ? "#10b981"
      : pred.prediction === "Away Win"
        ? "#ef4444"
        : "#f59e0b";

  const homeTeam = match.teams?.home?.name ?? "Home";
  const awayTeam = match.teams?.away?.name ?? "Away";
  const league = match.league?.name ?? "Unknown League";
  const matchDate = match.fixture?.date ? new Date(match.fixture.date) : null;
  const time = matchDate
    ? matchDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "--:--";

  const isToday = matchDate
    ? matchDate.toDateString() === new Date().toDateString()
    : false;

  const dateLabel = matchDate
    ? isToday
      ? "Today"
      : matchDate.toLocaleDateString([], {
          weekday: "short",
          month: "short",
          day: "numeric",
        })
    : "";
  const status = match.fixture?.status?.short ?? "NS";
  const isLive = ["1H", "HT", "2H", "ET", "BT", "P", "SUSP", "INT"].includes(
    status,
  );
  const homeScore = match.goals?.home ?? null;
  const awayScore = match.goals?.away ?? null;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? "#1a1740" : "#13103a",
        border: `1px solid ${hovered ? "#7c3aed60" : "#1e1b4b"}`,
        borderRadius: 14,
        padding: "18px 20px",
        cursor: "pointer",
        transition: "all 0.25s ease",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(16px)",
        boxShadow: hovered ? "0 4px 24px rgba(124,58,237,0.12)" : "none",
      }}
    >
      {/* League + Time */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 14,
        }}
      >
          
        <span style={{ fontSize: 11, color: "#7c3aed", fontWeight: 700 }}>
          ⚽ {league}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {isLive && (
            <span
              style={{
                fontSize: 9,
                background: "#ef444420",
                color: "#ef4444",
                padding: "2px 7px",
                borderRadius: 10,
                fontWeight: 700,
              }}
            >
              🔴 LIVE
            </span>
          )}
          <span
            style={{
              fontSize: 10,
              color: isToday ? "#10b981" : "#f59e0b",
              fontWeight: 700,
              background: isToday
                ? "rgba(16,185,129,0.1)"
                : "rgba(245,158,11,0.1)",
              padding: "2px 8px",
              borderRadius: 10,
              border: `1px solid ${isToday ? "rgba(16,185,129,0.2)" : "rgba(245,158,11,0.2)"}`,
            }}
          >
            {dateLabel}
          </span>
          <span
            style={{
              fontSize: 11,
              color: "#6b7280",
              fontFamily: "'Orbitron', monospace",
            }}
          >
            {time}
          </span>
        </div>
      </div>
      {/* Teams + Score */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <span
          style={{ fontSize: 14, fontWeight: 700, color: "#e2e8f0", flex: 1 }}
        >
          {homeTeam}
        </span>
        <div style={{ padding: "0 12px", textAlign: "center" }}>
          {homeScore !== null ? (
            <span
              style={{
                fontSize: 16,
                fontWeight: 900,
                color: "#fff",
                fontFamily: "'Orbitron', monospace",
              }}
            >
              {homeScore} - {awayScore}
            </span>
          ) : (
            <span style={{ fontSize: 11, color: "#4b5563" }}>VS</span>
          )}
        </div>
        <span
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: "#e2e8f0",
            flex: 1,
            textAlign: "right",
          }}
        >
          {awayTeam}
        </span>
      </div>

      {/* Confidence bar — only if prediction loaded */}
      {pred && (
        <div style={{ marginBottom: 14 }}>
          <ConfidenceBar
            home={pred.homeWinProbability}
            draw={pred.drawProbability}
            away={pred.awayWinProbability}
          />
        </div>
      )}

      {/* AI Button + Odds */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
        }}
      >
        <button
          onClick={fetchPrediction}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "6px 14px",
            borderRadius: 20,
            border: "none",
            background: pred ? `${pickColor}18` : "rgba(124,58,237,0.15)",
            color: pred ? pickColor : "#a78bfa",
            fontSize: 12,
            fontWeight: 700,
            cursor: "pointer",
            transition: "all 0.2s",
            border: `1px solid ${pred ? `${pickColor}40` : "rgba(124,58,237,0.3)"}`,
          }}
        >
          {loadingPred
            ? "⏳ Analyzing..."
            : pred
              ? `🤖 ${pred.prediction} · ${pred.confidence}%`
              : "🤖 Get AI Prediction"}
        </button>

        

        {match.odds?.[0]?.bookmakers?.[0]?.bets?.[0]?.values && (
          <div style={{ display: "flex", gap: 6 }}>
            {match.odds[0].bookmakers[0].bets[0].values
              .slice(0, 3)
              .map((o, i) => (
                <div
                  key={i}
                  style={{
                    padding: "4px 10px",
                    background: "#0f0c2e",
                    border: "1px solid #2d2a5e",
                    borderRadius: 7,
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#a78bfa",
                    fontFamily: "'Orbitron', monospace",
                  }}
                >
                  {o.odd}
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Expanded AI Analysis */}
      {expanded && pred && (
        <div
          style={{
            marginTop: 14,
            paddingTop: 14,
            borderTop: "1px solid #1e1b4b",
            animation: "fadeIn 0.3s ease",
          }}
        >
          <p
            style={{
              fontSize: 12,
              color: "#9ca3af",
              lineHeight: 1.7,
              marginBottom: 10,
            }}
          >
            <span style={{ color: "#7c3aed", fontWeight: 700 }}>
              🤖 AI Analysis:{" "}
            </span>
            {pred.analysis}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {pred.keyFactors?.map((f, i) => (
              <span
                key={i}
                style={{
                  fontSize: 10,
                  background: "#1e1b4b",
                  color: "#a78bfa",
                  padding: "3px 10px",
                  borderRadius: 20,
                  border: "1px solid #2d2a5e",
                }}
              >
                {f}
              </span>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
            <span style={{ fontSize: 11, color: "#6b7280" }}>
              Risk:{" "}
              <span
                style={{
                  color:
                    pred.riskLevel === "Low"
                      ? "#10b981"
                      : pred.riskLevel === "Medium"
                        ? "#f59e0b"
                        : "#ef4444",
                  fontWeight: 700,
                }}
              >
                {pred.riskLevel}
              </span>
            </span>
            {pred.valueBet && (
              <span
                style={{
                  fontSize: 10,
                  background: "#10b98120",
                  color: "#10b981",
                  padding: "2px 10px",
                  borderRadius: 20,
                  fontWeight: 700,
                }}
              >
                💰 Value Bet
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default MatchCard;
