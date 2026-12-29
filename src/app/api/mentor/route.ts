import { NextResponse } from "next/server";
import { generateMentorReply } from "@/lib/ai/mentorEngine";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      message?: string;
      contextRef?: string;
    };
    const message = (body.message ?? "").trim();
    if (!message) {
      return NextResponse.json(
        { error: "Mensagem vazia." },
        { status: 400 }
      );
    }

    const result = await generateMentorReply(message, body.contextRef);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Não foi possível processar sua pergunta agora." },
      { status: 500 }
    );
  }
}
