import { NextResponse } from "next/server";
const MARKET = process.env.MARKET_API_URL || "http://localhost:8080";
export async function GET() {
  try {
    const res = await fetch(`${MARKET}/api/market/distribution`, { next: { revalidate: 300 } });
    return NextResponse.json(await res.json(), { status: res.status });
  } catch {
    return NextResponse.json({ error: "Market API unreachable" }, { status: 503 });
  }
}
