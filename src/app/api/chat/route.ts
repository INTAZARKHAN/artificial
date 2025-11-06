// src/app/api/chat/route.ts
import { NextResponse, NextRequest } from "next/server";
import { callOpenAI, ChatCompletionRequestMessage } from "@/lib/openai";

// Handles POST requests to /api/chat
export async function POST(req: NextRequest) {
  try {
    // Parse the incoming JSON body
    const body = await req.json();

    // Expecting: { messages: [{ role: "user" | "assistant", content: string }, ...] }
    const messages = body?.messages as ChatCompletionRequestMessage[] | undefined;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "messages (non-empty array) required" },
        { status: 400 }
      );
    }

    // Safety check: prevent too-long conversations
    if (messages.length > 60) {
      return NextResponse.json(
        { error: "Too many messages (limit 60)" },
        { status: 400 }
      );
    }

    // Optional system message to guide the assistant’s tone
    const systemMessage: ChatCompletionRequestMessage = {
      role: "system",
      content: "You are a helpful AI assistant. Keep answers concise and friendly.",
    };

    // Call OpenAI (server-side, safe)
    const result = await callOpenAI([systemMessage, ...messages]);

    // Return the assistant’s response
    return NextResponse.json({
      ok: true,
      result: result.text,
      raw: result.raw,
    });
  } catch (err: any) {
    console.error("API /api/chat error:", err);
    return NextResponse.json(
      { error: err?.message ?? "Internal Server Error" },
      { status: 500 }
    );
  }
}
