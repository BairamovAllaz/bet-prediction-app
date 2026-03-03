import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import {
  getTeamForm,
  getHeadToHead,
  getTeamStats,
  getInjuries,
  getOdds,
} from "@/lib/football-api";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(request) {
  try {
    const { fixture } = await request.json();
    const homeTeamId = fixture.teams.home.id;
    const awayTeamId = fixture.teams.away.id;
    const leagueId = fixture.league.id;
    const fixtureId = fixture.fixture.id;

    const [homeForm, awayForm, h2h, homeStats, awayStats, injuries, odds] =
      await Promise.all([
        getTeamForm(homeTeamId, 5),
        getTeamForm(awayTeamId, 5),
        getHeadToHead(homeTeamId, awayTeamId),
        getTeamStats(homeTeamId, leagueId),
        getTeamStats(awayTeamId, leagueId),
        getInjuries(fixtureId),
        getOdds(fixtureId),
      ]);

    const formatForm = (fixtures, teamId) => {
      return fixtures
        .slice(0, 5)
        .map(f => {
          const isHome = f.teams.home.id === teamId;
          const homeGoals = f.goals.home;
          const awayGoals = f.goals.away;
          if (homeGoals === awayGoals) return "D";
          if (isHome) return homeGoals > awayGoals ? "W" : "L";
          return awayGoals > homeGoals ? "W" : "L";
        })
        .join(" ");
    };

    const formatH2H = h2hFixtures => {
      let homeWins = 0,
        awayWins = 0,
        draws = 0;
      h2hFixtures.slice(0, 5).forEach(f => {
        if (f.goals.home === f.goals.away) draws++;
        else if (f.goals.home > f.goals.away) homeWins++;
        else awayWins++;
      });
      return `Last 5: ${homeTeamId} won ${homeWins}, Draws ${draws}, ${awayTeamId} won ${awayWins}`;
    };

    const formatInjuries = injuryList => {
      if (!injuryList.length) return "No injuries reported";
      return injuryList
        .map(i => `${i.player.name} (${i.team.name}) - ${i.player.reason}`)
        .join(", ");
    };

    const formatOdds = oddsData => {
      if (!oddsData.length) return "Odds not available";
      const mainOdds = oddsData[0]?.bookmakers?.[0]?.bets?.[0]?.values;
      if (!mainOdds) return "Odds not available";
      return mainOdds.map(o => `${o.value}: ${o.odd}`).join(" | ");
    };

    const prompt = `
You are an expert football analyst. Analyze this match and give a prediction.

MATCH: ${fixture.teams.home.name} vs ${fixture.teams.away.name}
LEAGUE: ${fixture.league.name}
DATE: ${fixture.fixture.date}

HOME TEAM FORM (last 5): ${formatForm(homeForm, homeTeamId)}
AWAY TEAM FORM (last 5): ${formatForm(awayForm, awayTeamId)}

HEAD TO HEAD: ${formatH2H(h2h)}

HOME STATS THIS SEASON:
- Wins: ${homeStats?.fixtures?.wins?.total ?? "N/A"}
- Goals Scored: ${homeStats?.goals?.for?.total?.total ?? "N/A"}
- Goals Conceded: ${homeStats?.goals?.against?.total?.total ?? "N/A"}
- Home Win Rate: ${homeStats?.fixtures?.wins?.home ?? "N/A"}

AWAY STATS THIS SEASON:
- Wins: ${awayStats?.fixtures?.wins?.total ?? "N/A"}
- Goals Scored: ${awayStats?.goals?.for?.total?.total ?? "N/A"}
- Goals Conceded: ${awayStats?.goals?.against?.total?.total ?? "N/A"}
- Away Win Rate: ${awayStats?.fixtures?.wins?.away ?? "N/A"}

INJURIES/SUSPENSIONS: ${formatInjuries(injuries)}

BETTING ODDS: ${formatOdds(odds)}

Respond with ONLY a valid JSON object, no extra text:
{
  "prediction": "Home Win" | "Away Win" | "Draw",
  "confidence": <number 0-100>,
  "homeWinProbability": <number 0-100>,
  "drawProbability": <number 0-100>,
  "awayWinProbability": <number 0-100>,
  "analysis": "<2-3 sentence analysis>",
  "keyFactors": ["<factor 1>", "<factor 2>", "<factor 3>"],
  "valueBet": true | false,
  "riskLevel": "Low" | "Medium" | "High"
}
`;

    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1000,
    });

    const rawText = response.choices[0].message.content;
    const cleaned = rawText.replace(/```json|```/g, "").trim();
    const prediction = JSON.parse(cleaned);

    return NextResponse.json({
      success: true,
      fixture: {
        id: fixtureId,
        home: fixture.teams.home.name,
        away: fixture.teams.away.name,
        date: fixture.fixture.date,
        league: fixture.league.name,
      },
      prediction,
    });
  } catch (error) {
    console.error("Prediction error:", error.message);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}
