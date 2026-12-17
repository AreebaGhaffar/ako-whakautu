import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getContent } from "@/lib/content";
import { saveContent } from "./actions";

export default async function ContentPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const { saved } = await searchParams;
  const c = await getContent();
  const input = "w-full rounded border p-3";

  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <Link href="/admin" className="underline">
        ← Dashboard
      </Link>
      <h1 className="text-2xl font-bold">Home page text</h1>
      {saved && <p role="status">Saved.</p>}
      <form action={saveContent} className="space-y-3">
        <label className="block">
          Heading
          <input
            name="title"
            defaultValue={c.title}
            maxLength={150}
            className={input}
          />
        </label>
        <label className="block">
          Introduction
          <textarea
            name="intro"
            defaultValue={c.intro}
            rows={8}
            maxLength={3000}
            className={input}
          />
        </label>
        <label className="block">
          Button text
          <input
            name="button"
            defaultValue={c.button}
            maxLength={50}
            className={input}
          />
        </label>
        <label className="block">
          Notes for the AI assistant
          <textarea
            name="notes"
            defaultValue={c.notes}
            rows={5}
            maxLength={3000}
            className={input}
          />
        </label>
        <button className="rounded bg-teal-800 px-4 py-2 text-white">
          Save
        </button>
      </form>
    </main>
  );
}
