import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { payPath } from "@/lib/paylink";
import { removeRegistration, updateStudent } from "./actions";

const messages: Record<string, string> = {
  saved: "Saved.",
  invalid: "Please check the details.",
  haspaid: "This student has a payment, so the record can’t be removed.",
};

export default async function StudentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ result?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const { result } = await searchParams;
  const r = await db.registration.findUnique({ where: { id }, include: { fees: true } });
  if (!r) notFound();
  const input = "w-full rounded border p-3";
  const fields = [
    ["studentName", "Student name", r.studentName],
    ["parentName", "Parent name", r.parentName ?? ""],
    ["email", "Email", r.email],
    ["phone", "Phone", r.phone],
    ["className", "Class", r.className ?? ""],
  ];

  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <Link href="/admin/registrations" className="underline">← Registrations</Link>
      <h1 className="text-2xl font-bold">{r.studentName}</h1>
      {result && <p role="status">{messages[result]}</p>}
      <form action={updateStudent.bind(null, r.id)} className="space-y-3">
        {fields.map(([name, label, value]) => (
          <label key={name} className="block">{label}
            <input name={name} defaultValue={value} className={input} />
          </label>
        ))}
        <button className="rounded bg-teal-800 px-4 py-2 text-white">Save</button>
      </form>
      {r.fees.filter((f) => !f.paidAt).map((f) => (
        <label key={f.id} className="block">Payment link (copy and send)
          <input readOnly value={`${process.env.APP_URL}${payPath(f.id)}`} className={input} />
        </label>
      ))}
      <form action={removeRegistration.bind(null, r.id)} className="space-y-2">
        <label className="flex gap-2">
          <input type="checkbox" required /> Yes, remove this registration
        </label>
        <button className="rounded border border-red-700 px-4 py-2 text-red-700">Remove</button>
      </form>
    </main>
  );
}