import Stripe from "stripe";
import { db } from "@/lib/db";
import { getSetting } from "@/lib/settings";

export async function POST(req: Request) {
  const stripe = new Stripe(await getSetting("STRIPE_SECRET_KEY"));
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      await req.text(),
      req.headers.get("stripe-signature") ?? "",
      await getSetting("STRIPE_WEBHOOK_SECRET"),
    );
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object;
    const feeId = session.metadata?.feeId;

    if (session.payment_status === "paid" && feeId) {
      const fee = await db.fee.findUnique({ where: { id: feeId } });
      if (fee && session.amount_total === fee.amountCents &&
          session.currency === fee.currency) {
        await db.$transaction([
          db.payment.upsert({
            where: { stripeSessionId: session.id },
            update: {},
            create: { feeId, amountCents: fee.amountCents, stripeSessionId: session.id },
          }),
          db.fee.updateMany({
            where: { id: feeId, paidAt: null },
            data: { paidAt: new Date() },
          }),
        ]);
      } else {
        console.error("Payment does not match a fee:", session.id);
      }
    }
  }

  return new Response("ok");
}