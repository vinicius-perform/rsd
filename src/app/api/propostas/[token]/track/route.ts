import { NextResponse } from "next/server";
import {
  getServerProposalViews,
  recordServerProposalView,
} from "@/lib/store/proposalTracker";

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  return NextResponse.json({
    token,
    views: getServerProposalViews(token),
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  let dwellSeconds = 0;
  try {
    const body = (await request.json()) as { dwellSeconds?: number };
    dwellSeconds = Math.max(0, Math.min(3600, Number(body.dwellSeconds ?? 0)));
  } catch {
    dwellSeconds = 0;
  }

  const views = recordServerProposalView(token, dwellSeconds);
  return NextResponse.json({ token, views });
}
