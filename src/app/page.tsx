import Link from "next/link";
import { db } from "@/lib/db";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Home() {
  const c = await getContent();
  const courses = await db.course.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
  });

  return (
    <main className="mx-auto max-w-2xl p-6 py-12">
      <section className="text-center">
        <h1 className="text-4xl font-bold">{c.title}</h1>
        <p className="mt-6 whitespace-pre-line text-lg">{c.intro}</p>
        <Link href="/register"
          className="mt-8 inline-block rounded bg-teal-800 px-8 py-3 text-white">
          {c.button}
        </Link>
      </section>

      {courses.length > 0 && (
        <section className="mt-14 space-y-3">
          <h2 className="text-2xl font-bold">Our courses</h2>
          {courses.map((course) => (
            <article key={course.id} className="rounded border-l-4 border-gold bg-background p-4">
              <h3 className="font-bold">{course.name}</h3>
              {course.description && <p>{course.description}</p>}
              <p className="text-sm">
                {course.schedule && `${course.schedule} · `}
                {course.currency.toUpperCase()} {(course.feeCents / 100).toFixed(2)}
              </p>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}