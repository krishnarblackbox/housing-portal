import { NextRequest, NextResponse } from "next/server";
const MARKET = process.env.MARKET_API_URL || "http://localhost:8080";
export async function GET(req: NextRequest) {
  try {
    const params = req.nextUrl.searchParams.toString();
    const url = `${MARKET}/api/market/export/csv${params ? `?${params}` : ""}`;
    const res = await fetch(url);
    const text = await res.text();
    return new NextResponse(text, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": "attachment; filename=properties.csv",
      },
    });
  } catch {
    return NextResponse.json({ error: "Market API unreachable" }, { status: 503 });
  }
}
