import { getTodayFixtures } from "@/lib/football-api";
import { NextResponse } from "next/server";

export async function GET(request) {
    try{
        const {searchParams} = new URL(request.url);
        const league = searchParams.get("league");

        const fixtures = await getTodayFixtures(league);

        return NextResponse.json({
            success: true,
            count : fixtures.length,
            data: fixtures
        })
    }catch(error){
        console.error("Error fetching today's fixtures:", error);
        return NextResponse.json({
            success: false,
            message: "Failed to fetch today's fixtures"
        }, { status: 500 });
    }
}