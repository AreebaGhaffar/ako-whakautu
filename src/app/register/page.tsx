import { db } from "@/lib/db";
import { register } from "./actions";

export const dynamic = "force-dynamic";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ done?: string; error?: string }>;
}) {
  const { done, error } = await searchParams;
  if (done) {
    return <main className="p-6 text-center text-xl">Thank you! Your registration was received.</main>;
  }

  const courses = await db.course.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
  });
  const input = "w-full rounded border bg-background p-3";

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-2xl font-bold">Register</h1>
      {error && <p role="alert" className="mb-3 text-red-600">Please check your details.</p>}
      <form action={register} className="space-y-3">
        <input name="studentName" required maxLength={100} placeholder="Student name" className={input} />
        <input name="parentName" maxLength={100} placeholder="Parent name (optional)" className={input} />
        <input name="email" type="email" required maxLength={200} placeholder="Email" className={input} />
        <input name="phone" type="tel" required maxLength={20} placeholder="Phone" className={input} />
        <input name="className" maxLength={50} placeholder="Class or year (optional)" className={input} />
        <select name="courseId" required defaultValue="" className={input}>
          <option value="" disabled>Choose a course</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.currency.toUpperCase()} {(c.feeCents / 100).toFixed(2)})
            </option>
          ))}
        </select>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button className="w-full rounded bg-teal-800 p-3 text-white">Register</button>
      </form>
    </main>
  );
}