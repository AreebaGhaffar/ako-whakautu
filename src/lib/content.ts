import { db } from "./db";

export async function getContent() {
  const rows = await db.siteContent.findMany();
  const saved = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return {
    title: saved.title || "Nau mai, haere mai. Welcome!",
    intro: saved.intro || "Register for a course and pay your fees online.",
    button: saved.button || "Register now",
    notes: saved.notes || "",
  };
}