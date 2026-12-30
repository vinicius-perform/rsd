import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Mentor IA desativado." },
    { status: 404 }
  );
}
