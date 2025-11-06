// src/lib/openai.ts
export type Role = "system" | "user" | "assistant";

export interface ChatCompletionRequestMessage {
  role: Role;
  content: string;
}

const OPENAI_KEY = process.env.OPENAI_API_KEY;
const DEFAULT_MODEL = process.env.OPENAI_DEFAULT_MODEL ?? "gpt-4o-mini";

if (!OPENAI_KEY) {
  // Fail fast in dev so you notice missing env var
  throw new Error("Missing OPENAI_API_KEY environment variable");
}

export async function callOpenAI(messages: ChatCompletionRequestMessage[]) {
  // Basic payload; tweak temperature / max_tokens as needed
  const payload = {
    model: DEFAULT_MODEL,
    messages,
    max_tokens: 800,
    temperature: 0.6,
  };

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_KEY}`,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI returned ${res.status}: ${text}`);
  }

  const data = await res.json();
  // Defensive access — modern responses usually have data.choices[0].message.content
  const assistantText =
    data?.choices?.[0]?.message?.content ?? data?.choices?.[0]?.text ?? "";

  return { raw: data, text: assistantText as string };
}
