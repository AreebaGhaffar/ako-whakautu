import { createHmac, timingSafeEqual } from "crypto";

function sign(feeId: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is missing");
  return createHmac("sha256", secret).update(`pay:${feeId}`).digest("hex");
}

export const payPath = (feeId: string) => `/pay/${feeId}?t=${sign(feeId)}`;

export function validPayToken(feeId: string, token: string) {
  const a = Buffer.from(sign(feeId));
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}