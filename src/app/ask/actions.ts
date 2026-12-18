"use server";

import { GoogleGenAI } from "@google/genai";
import { db } from "@/lib/db";
import { getSetting } from "@/lib/settings";

let windowStart = 0;
let count = 0;

export async function ask(question: string): Promise<string> {
  const q = String(question).trim().slice(0, 500);
  if (!q) return "Please type a question.";

  if (Date.now() - windowStart > 60_000) { windowStart = Date.now(); count = 0; }
  if (++count > 10) return "The assistant is busy. Please try again in a minute.";

  try {
    const courses = await db.course.findMany({ where: { active: true } });
    const notes = await db.siteContent.findUnique({ where: { key: "notes" } });
    const facts = courses.map((c) =>
      `${c.name}: ${c.description ?? ""} Timings: ${c.schedule ?? "not listed"}. ` +
      `Fee: ${c.currency.toUpperCase()} ${(c.feeCents / 100).toFixed(2)}`).join("\n");

    const ai = new GoogleGenAI({ apiKey: await getSetting("GEMINI_API_KEY") });
    const res = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
      contents: q,
      config: {
        maxOutputTokens: 800,
        systemInstruction:
          "You are the assistant for an academy. Reply in one or two friendly, complete sentences, in plain text, in the " +
          "language of the question. Use only the facts below. If the answer is not " +
          "there, say so and suggest contacting the academy.\n\n" +
          `Courses:\n${facts}\n\nAcademy notes:\n${notes?.value ?? "none"}`,
      },
    });
    return res.text || "Sorry, I couldn't answer that.";
  } catch (e) {
    console.error("Gemini error", e);
    return "Sorry, the assistant is unavailable right now.";
  }
}