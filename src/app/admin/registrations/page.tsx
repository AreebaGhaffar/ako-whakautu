import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const date = (d: Date) => d.toLocaleDateString("en-GB");

export default async function RegistrationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();
  const { status } = await searchParams;
  const now = new Date();

  const fees = await db.fee.findMany({
    include: {
      registration: { include: { course: true } },
      payments: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { registration: { createdAt: "desc" } },
  });

  const rows = fees
    .map((f) => ({
      ...f,
      status: f.paidAt ? "Paid" : f.dueDate < now ? "Overdue" : "Pending",
    }))
    .filter((f) => !status || f.status === status);

  const colour: Record<string, string> = {
    Paid: "bg-green-100 text-green-900",
    Pending: "bg-amber-100 text-amber-900",
    Overdue: "bg-red-100 text-red-900",
  };

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <Link href="/admin" className="underline">
        ← Dashboard
      </Link>
      <h1 className="text-2xl font-bold">Registrations and fees</h1>
      <nav className="flex gap-4 underline">
        <Link href="/admin/registrations">All</Link>
        {["Pending", "Overdue", "Paid"].map((s) => (
          <Link key={s} href={`/admin/registrations?status=${s}`}>
            {s}
          </Link>
        ))}
      </nav>

      {rows.length === 0 && <p>No records here yet.</p>}

      {rows.map((f) => (
        <article key={f.id} className="rounded border bg-background p-4">
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-bold">{f.registration.studentName}</h2>
            <span className={`rounded px-2 py-1 text-sm ${colour[f.status]}`}>
              {f.status}
            </span>
          </div>
          <p>
            {f.registration.course.name}
            {f.registration.className && `, ${f.registration.className}`}
          </p>
          <p>
            {f.currency.toUpperCase()} {(f.amountCents / 100).toFixed(2)}, due{" "}
            {date(f.dueDate)}
          </p>
          <p className="break-words text-sm">
            {f.registration.parentName && `${f.registration.parentName}, `}
            {f.registration.email}, {f.registration.phone}
          </p>
          {f.payments.map((p) => (
            <p key={p.id} className="text-sm">
              Paid {(p.amountCents / 100).toFixed(2)} on {date(p.createdAt)}
            </p>
          ))}
          <Link
            href={`/admin/registrations/${f.registration.id}`}
            className="underline"
          >
            Manage student
          </Link>
        </article>
      ))}
    </main>
  );
}
