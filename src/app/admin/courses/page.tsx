import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { saveCourse } from "./actions";

type Course = {
  id: string; name: string; description: string | null;
  schedule: string | null; feeCents: number; active: boolean;
};

function CourseForm({ course }: { course?: Course }) {
  const input = "w-full rounded border p-2";
  return (
    <form action={saveCourse} className="space-y-2 rounded border p-4">
      <input type="hidden" name="id" value={course?.id ?? ""} />
      <input name="name" required maxLength={100} placeholder="Course name"
        defaultValue={course?.name} className={input} />
      <textarea name="description" maxLength={500} placeholder="Description"
        defaultValue={course?.description ?? ""} className={input} />
      <input name="schedule" maxLength={100} placeholder="Timings, e.g. Mon 4–5 pm"
        defaultValue={course?.schedule ?? ""} className={input} />
      <input name="fee" type="number" min="0" step="0.01" required placeholder="Fee"
        defaultValue={course ? (course.feeCents / 100).toFixed(2) : ""}
        className={input} />
      <label className="flex items-center gap-2">
        <input type="checkbox" name="active" defaultChecked={course?.active ?? true} />
        Open for registration
      </label>
      <button className="rounded bg-teal-800 px-4 py-2 text-white">
        {course ? "Save changes" : "Add course"}
      </button>
    </form>
  );
}

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const { error } = await searchParams;
  const courses = await db.course.findMany({ orderBy: { name: "asc" } });

  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <Link href="/admin" className="underline">← Dashboard</Link>
      <h1 className="text-2xl font-bold">Courses</h1>
      {error && <p role="alert" className="text-red-600">Please check the course details.</p>}
      <CourseForm />
      {courses.map((c) => <CourseForm key={c.id} course={c} />)}
    </main>
  );
}