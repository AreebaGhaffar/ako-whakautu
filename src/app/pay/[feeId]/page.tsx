import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { validPayToken } from "@/lib/paylink";
import { checkout } from "./actions";

export default async function PayPage({
  params,
  searchParams,
}: {
  params: Promise<{ feeId: string }>;
  searchParams: Promise<{ t?: string; done?: string }>;
}) {
  const { feeId } = await params;
  const { t = "", done } = await searchParams;
  if (!validPayToken(feeId, t)) notFound();
  const fee = await db.fee.findUnique({
    where: { id: feeId },
    include: { registration: { include: { course: true } } },
  });
  if (!fee) notFound();

  return (
    <main className="mx-auto max-w-md space-y-4 p-6 text-center">
      <h1 className="text-2xl font-bold">{fee.registration.course.name}</h1>
      <p className="text-xl">{fee.currency.toUpperCase()} {(fee.amountCents / 100).toFixed(2)}</p>
      {fee.paidAt ? (
        <p>This fee is paid. Thank you!</p>
      ) : done ? (
        <p>Thank you. We are confirming your payment.</p>
      ) : (
        <form action={checkout.bind(null, fee.id, t)}>
          <button className="w-full rounded bg-teal-800 p-3 text-white">Pay now</button>
        </form>
      )}
    </main>
  );
}