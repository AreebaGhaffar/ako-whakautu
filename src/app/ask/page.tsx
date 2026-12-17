"use client";

import { useState } from "react";
import { ask } from "./actions";

export default function AskPage() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setAnswer(await ask(question));
    setBusy(false);
  }

  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Ask us</h1>
      <p className="text-sm">Ask about courses, timings and fees. Please don’t type personal details.</p>
      <form onSubmit={send} className="space-y-3">
        <textarea value={question} onChange={(e) => setQuestion(e.target.value)}
          required maxLength={500} rows={3} aria-label="Your question"
          className="w-full rounded border p-3" />
        <button disabled={busy}
          className="rounded bg-teal-800 px-6 py-2 text-white disabled:opacity-50">
          {busy ? "Thinking..." : "Ask"}
        </button>
      </form>
      {answer && <p role="status" className="whitespace-pre-line rounded border bg-background p-4">{answer}</p>}
    </main>
  );
}