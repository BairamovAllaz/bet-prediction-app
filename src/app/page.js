"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Navbar from "@/components/layout/Navbar";
import MatchCard from "@/components/matches/MatchCard";
import Header from "@/components/layout/Header";
import LeagueSearchPopup from "@/components/matches/LeagueSearchPopup";

const BIG_LEAGUES = [
  "Premier League",
  "La Liga",
  "Serie A",
  "Bundesliga",
  "Ligue 1",
];

export default function HomePage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");
  const [showLeaguePopup, setShowLeaguePopup] = useState(false);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const handleSearch = useCallback(e => setSearch(e.target.value), []);

  const allLeagues = [
    ...new Set(matches.map(m => m.league?.name).filter(Boolean)),
  ];


  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);
  
  useEffect(() => {
    const fetchMatches = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/matches");
        const data = await res.json();
        if (data.success) {
          setMatches(data.data);
        } else {
          setError("Failed to load matches");
        }
      } catch (err) {
        setError("Failed to connect to API");
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();
  }, []);

  const leagues = [
    "All",
    ...new Set(matches.map(m => m.league?.name).filter(Boolean)),
  ];
  const filtered = matches.filter(m => {
      const homeTeam = m.teams?.home?.name?.toLowerCase() ?? "";
      const awayTeam = m.teams?.away?.name?.toLowerCase() ?? "";
      const league = m.league?.name?.toLowerCase() ?? "";
      const searchLower = debouncedSearch.toLowerCase();

      const searchOk =
        debouncedSearch === "" ||
        homeTeam.includes(searchLower) ||
        awayTeam.includes(searchLower) ||
        league.includes(searchLower);

    const leagueOk = filter === "All" || m.league?.name === filter;

    if (!searchOk || !leagueOk) return false;

    if (dateFilter === "Today") {
      const d = new Date(m.fixture?.date);
      return d.toDateString() === new Date().toDateString();
    }
    if (dateFilter === "Tomorrow") {
      const d = new Date(m.fixture?.date);
      const tom = new Date();
      tom.setDate(tom.getDate() + 1);
      return d.toDateString() === tom.toDateString();
    }
    return true;
  });

  const todayCount = matches.filter(m => {
    const d = m.fixture?.date ? new Date(m.fixture.date) : null;
    return d && d.toDateString() === new Date().toDateString();
  }).length;

  const tomorrowCount = matches.length - todayCount;
 const liveCount = matches.filter(m =>
   ["1H", "HT", "2H", "ET"].includes(m.fixture?.status?.short),
 ).length;
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0a0820",
        color: "#e2e8f0",
        fontFamily: "'Outfit', sans-serif",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Orbitron:wght@400;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #7c3aed; border-radius: 4px; }
        @keyframes fadeIn { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      {/* NAVBAR */}
      <Navbar />
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 24px" }}>
        {/* Header */}
        <Header matches={matches} />

        {/* Stats row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 12,
            marginBottom: 24,
          }}
        >
          {[
            { label: "Today", value: loading ? "..." : todayCount, icon: "📅" },
            {
              label: "Tomorrow",
              value: loading ? "..." : tomorrowCount,
              icon: "🗓️",
            },
            {
              label: "Live Now",
              value: loading ? "..." : liveCount,
              icon: "🔴",
            },
            { label: "AI Accuracy", value: "71.4%", icon: "🎯" },
          ].map(stat => (
            <div
              key={stat.label}
              style={{
                background: "#13103a",
                border: "1px solid #1e1b4b",
                borderRadius: 12,
                padding: "14px 18px",
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <span style={{ fontSize: 22 }}>{stat.icon}</span>
              <div>
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 800,
                    color: "#fff",
                    fontFamily: "'Orbitron', monospace",
                  }}
                >
                  {stat.value}
                </div>
                <div style={{ fontSize: 11, color: "#6b7280" }}>
                  {stat.label}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* League filter — 5 big leagues + search */}
        {!loading && !error && (
          <div
            style={{
              display: "flex",
              gap: 8,
              marginBottom: 24,
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            {/* All button */}
            <button
              onClick={() => setFilter("All")}
              style={{
                padding: "7px 16px",
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 600,
                background:
                  filter === "All"
                    ? "linear-gradient(135deg, #7c3aed, #6d28d9)"
                    : "#13103a",
                border: `1px solid ${filter === "All" ? "#7c3aed" : "#1e1b4b"}`,
                color: filter === "All" ? "#fff" : "#9ca3af",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              All
            </button>

            {/* Top 5 leagues */}
            {BIG_LEAGUES.filter(l => allLeagues.includes(l)).map(league => (
              <button
                key={league}
                onClick={() => setFilter(league)}
                style={{
                  padding: "7px 16px",
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 600,
                  background:
                    filter === league
                      ? "linear-gradient(135deg, #7c3aed, #6d28d9)"
                      : "#13103a",
                  border: `1px solid ${filter === league ? "#7c3aed" : "#1e1b4b"}`,
                  color: filter === league ? "#fff" : "#9ca3af",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                {league}
              </button>
            ))}

            {/* Search button */}
            <button
              onClick={() => setShowLeaguePopup(true)}
              style={{
                padding: "7px 16px",
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 600,
                background: !["All", ...BIG_LEAGUES].includes(filter)
                  ? "linear-gradient(135deg, #7c3aed, #6d28d9)"
                  : "#13103a",
                border: `1px solid ${!["All", ...BIG_LEAGUES].includes(filter) ? "#7c3aed" : "#1e1b4b"}`,
                color: !["All", ...BIG_LEAGUES].includes(filter)
                  ? "#fff"
                  : "#9ca3af",
                cursor: "pointer",
                transition: "all 0.2s",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              🔍{" "}
              {!["All", ...BIG_LEAGUES].includes(filter)
                ? filter
                : "More Leagues"}
            </button>
          </div>
        )}

        {/* Match Search */}
        <div style={{ marginBottom: 24 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "#13103a",
              border: `1px solid ${search ? "#7c3aed60" : "#1e1b4b"}`,
              borderRadius: 12,
              padding: "12px 16px",
              transition: "border-color 0.2s",
              boxShadow: search ? "0 0 0 3px rgba(124,58,237,0.1)" : "none",
            }}
          >
            <span style={{ fontSize: 16, flexShrink: 0 }}>🔍</span>
            <input
              autoFocus={false}
              value={search}
              onChange={handleSearch}
              onFocus={e => (e.target.style.outline = "none")}
              placeholder="Search team or league... e.g. Arsenal, Real Madrid"
              style={{
                background: "transparent",
                border: "none",
                outline: "none",
                color: "#e2e8f0",
                fontSize: 14,
                width: "100%",
                fontFamily: "'Outfit', sans-serif",
              }}
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                style={{
                  background: "#1e1b4b",
                  border: "none",
                  borderRadius: "50%",
                  width: 22,
                  height: 22,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#9ca3af",
                  cursor: "pointer",
                  fontSize: 12,
                  flexShrink: 0,
                }}
              >
                ×
              </button>
            )}
          </div>

          {/* Search results count */}
          {debouncedSearch && (
            <div style={{ marginTop: 8, fontSize: 12, color: "#6b7280" }}>
              {filtered.length === 0 ? (
                <span style={{ color: "#ef4444" }}>
                  No matches for "
                  <span style={{ color: "#e2e8f0" }}>{debouncedSearch}</span>"
                </span>
              ) : (
                <span>
                  Found{" "}
                  <span style={{ color: "#a78bfa", fontWeight: 700 }}>
                    {filtered.length}
                  </span>{" "}
                  matches for "
                  <span style={{ color: "#e2e8f0" }}>{debouncedSearch}</span>"
                </span>
              )}
            </div>
          )}
        </div>

        {/* Match cards */}
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          {filtered.map((match, i) => (
            <MatchCard
              key={match.id}
              match={match}
              index={i}
              filtered={filtered}
              search={search}
            />
          ))}
        </div>

        {/* League search popup */}
        {showLeaguePopup && (
          <LeagueSearchPopup
            leagues={leagues}
            onSelect={league => setFilter(league)}
            onClose={() => setShowLeaguePopup(false)}
            BIG_LEAGUES={BIG_LEAGUES}
          />
        )}
      </div>
    </div>
  );
}
