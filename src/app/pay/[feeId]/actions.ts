"use server";

import Stripe from "stripe";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { payPath, validPayToken } from "@/lib/paylink";
import { getSetting } from "@/lib/settings";

export async function checkout(feeId: string, token: string) {
  if (!validPayToken(feeId, token)) notFound();
  const fee = await db.fee.findUnique({
    where: { id: feeId },
    include: { registration: { include: { course: true } } },
  });
  if (!fee || fee.paidAt) notFound();

  const stripe = new Stripe(await getSetting("STRIPE_SECRET_KEY"));
  const back = `${process.env.APP_URL}${payPath(fee.id)}`;
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: fee.registration.email,
    line_items: [{
      quantity: 1,
      price_data: {
        currency: fee.currency,
        unit_amount: fee.amountCents,
        product_data: { name: fee.registration.course.name },
      },
    }],
    metadata: { feeId: fee.id },
    success_url: `${back}&done=1`,
    cancel_url: back,
  });
  redirect(session.url!);
}