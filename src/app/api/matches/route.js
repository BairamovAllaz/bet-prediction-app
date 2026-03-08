import { NextResponse } from "next/server";
import axios from "axios";

export async function GET(request) {
  try {
    // Get today + tomorrow dates
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    const formatDate = d => d.toISOString().split("T")[0];

    // Fetch today AND tomorrow in parallel
    const [todayRes, tomorrowRes] = await Promise.all([
      axios.get("https://v3.football.api-sports.io/fixtures", {
        headers: { "x-apisports-key": process.env.FOOTBALL_API_KEY },
        params: { date: formatDate(today), timezone: "Europe/London" },
      }),
      axios.get("https://v3.football.api-sports.io/fixtures", {
        headers: { "x-apisports-key": process.env.FOOTBALL_API_KEY },
        params: { date: formatDate(tomorrow), timezone: "Europe/London" },
      }),
    ]);

    const allMatches = [
      ...todayRes.data.response,
      ...tomorrowRes.data.response,
    ];

    // Filter only upcoming (not finished)
    const upcoming = allMatches.filter(
      m =>
        !["FT", "AET", "PEN", "AWD", "WO"].includes(m.fixture?.status?.short),
    );

    return NextResponse.json({
      success: true,
      count: upcoming.length,
      data: upcoming,
    });
  } catch (error) {
    console.error("Error:", error.message);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}
