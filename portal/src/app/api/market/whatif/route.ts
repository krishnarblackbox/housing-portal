import { NextRequest, NextResponse } from "next/server";
const MARKET = process.env.MARKET_API_URL || "http://localhost:8080";
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const res = await fetch(`${MARKET}/api/market/whatif`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return NextResponse.json(await res.json(), { status: res.status });
  } catch {
    return NextResponse.json({ error: "Market API unreachable" }, { status: 503 });
  }
}
