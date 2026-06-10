import { NextResponse } from "next/server";

const ESTIMATOR = process.env.ESTIMATOR_API_URL || "http://localhost:8001";

export async function GET() {
  try {
    const res = await fetch(`${ESTIMATOR}/model-info`, { next: { revalidate: 3600 } });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ error: "Estimator API unreachable" }, { status: 503 });
  }
}
