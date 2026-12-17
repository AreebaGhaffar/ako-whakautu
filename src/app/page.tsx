import Link from "next/link";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Home() {
  const c = await getContent();
  return (
    <main className="mx-auto max-w-2xl p-6 py-16 text-center">
      <h1 className="text-4xl font-bold">{c.title}</h1>
      <p className="mt-6 whitespace-pre-line text-lg">{c.intro}</p>
      <Link href="/register"
        className="mt-8 inline-block rounded bg-teal-800 px-8 py-3 text-white">
        {c.button}
      </Link>
    </main>
  );
}