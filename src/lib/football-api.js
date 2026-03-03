import axios from "axios";

const footballApi = axios.create({
  baseURL: "https://v3.football.api-sports.io",
  headers: {
    "x-apisports-key": process.env.FOOTBALL_API_KEY,
  },
});

export async function getTodayFixtures(leagueId = null) {
  const today = new Date().toISOString().split("T")[0];
  const params = { date: today, timezone: "Europe/London" };
  if (leagueId) params.league = leagueId;
  const res = await footballApi.get("/fixtures", { params });
  return res.data.response;
}

export async function getFixturesByDate(date) {
  const res = await footballApi.get("/fixtures", {
    params: { date, timezone: "Europe/London" },
  });
  return res.data.response;
}

export async function getHeadToHead(team1Id, team2Id) {
  const res = await footballApi.get("/fixtures/headtohead", {
    params: { h2h: `${team1Id}-${team2Id}`, last: 10 },
  });
  return res.data.response;
}

export async function getTeamForm(teamId, last = 5) {
  const res = await footballApi.get("/fixtures", {
    params: { team: teamId, last },
  });
  return res.data.response;
}

export async function getTeamStats(teamId, leagueId, season = 2024) {
  const res = await footballApi.get("/teams/statistics", {
    params: { team: teamId, league: leagueId, season },
  });
  return res.data.response;
}

export async function getInjuries(fixtureId) {
  const res = await footballApi.get("/injuries", {
    params: { fixture: fixtureId },
  });
  return res.data.response;
}

export async function getOdds(fixtureId) {
  const res = await footballApi.get("/odds", {
    params: { fixture: fixtureId, bookmaker: 6 }, // 6 = Bet365
  });
  return res.data.response;
}

export async function getStandings(leagueId, season = 2024) {
  const res = await footballApi.get("/standings", {
    params: { league: leagueId, season },
  });
  return res.data.response;
}

export async function getLiveFixtures() {
  const res = await footballApi.get("/fixtures", {
    params: { live: "all" },
  });
  return res.data.response;
}