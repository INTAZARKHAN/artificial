// src/app/page.tsx
"use client";

import React, { useState } from "react";

type Message = { role: "user" | "assistant"; content: string };

export default function Page() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    const text = input.trim();
    if (!text) return;

    const newMessages: Message[] = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const resp = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages.map(m => ({ role: m.role, content: m.content })) }),
      });

      const data = await resp.json();

      if (!resp.ok) {
        setError(data?.error ?? "API error");
        setLoading(false);
        return;
      }

      const assistantText = data.result ?? "No response";
      setMessages(prev => [...prev, { role: "assistant", content: assistantText }]);
    } catch (e: any) {
      setError(e?.message ?? "Network error");
    } finally {
      setLoading(false);
    }
  }

  function clearConversation() {
    setMessages([]);
    setInput("");
    setError(null);
  }

  return (
    <main className="min-h-screen p-6 bg-slate-50">
      <div className="max-w-3xl mx-auto">
        <header className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold">AI Chat Assistant</h1>
          <button
            onClick={clearConversation}
            className="text-sm px-3 py-1 border rounded hover:bg-gray-100"
          >
            Clear
          </button>
        </header>

        <section className="mb-4 space-y-3">
          {messages.length === 0 && <p className="text-sm text-gray-500">Say hi to the assistant 👋</p>}
          {messages.map((m, i) => (
            <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
              <div
                className={`inline-block p-3 rounded-lg shadow-sm ${
                  m.role === "user" ? "bg-white" : "bg-indigo-50"
                }`}
                style={{ maxWidth: "90%" }}
              >
                <div className="text-xs text-gray-500 mb-1">{m.role}</div>
                <div className="whitespace-pre-wrap">{m.content}</div>
              </div>
            </div>
          ))}
        </section>

        <section className="flex gap-2">
          <input
            className="flex-1 p-3 rounded border"
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
          />
          <button
            onClick={send}
            disabled={loading}
            className="px-4 py-2 rounded bg-indigo-600 text-white disabled:opacity-60"
          >
            {loading ? "Sending…" : "Send"}
          </button>
        </section>

        {error && <p className="mt-3 text-red-600">{error}</p>}

        <footer className="mt-6 text-xs text-gray-500">
          <div>Server-side key usage: OPENAI_API_KEY (kept on server)</div>
        </footer>
      </div>
    </main>
  );
}
