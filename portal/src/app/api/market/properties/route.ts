import { NextRequest, NextResponse } from "next/server";
const MARKET = process.env.MARKET_API_URL || "http://localhost:8080";
export async function GET(req: NextRequest) {
  try {
    const params = req.nextUrl.searchParams.toString();
    const url = `${MARKET}/api/market/properties${params ? `?${params}` : ""}`;
    const res = await fetch(url, { next: { revalidate: 60 } });
    return NextResponse.json(await res.json(), { status: res.status });
  } catch {
    return NextResponse.json({ error: "Market API unreachable" }, { status: 503 });
  }
}
