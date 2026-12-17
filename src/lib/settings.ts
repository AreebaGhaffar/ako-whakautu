import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";
import { db } from "./db";

export const SETTING_NAMES = [
  "STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET", "GEMINI_API_KEY",
] as const;
type Name = (typeof SETTING_NAMES)[number];

function key() {
  if (!process.env.AUTH_SECRET) throw new Error("AUTH_SECRET is missing");
  return createHash("sha256").update(process.env.AUTH_SECRET).digest();
}

export async function setSetting(name: Name, value: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([c.update(value, "utf8"), c.final()]);
  const stored = [iv, c.getAuthTag(), data].map((b) => b.toString("base64")).join(".");
  await db.siteContent.upsert({
    where: { key: name },
    update: { value: stored },
    create: { key: name, value: stored },
  });
}

export async function getSetting(name: Name) {
  const row = await db.siteContent.findUnique({ where: { key: name } });
  if (!row) return process.env[name] ?? "";
  const [iv, tag, data] = row.value.split(".").map((s) => Buffer.from(s, "base64"));
  const d = createDecipheriv("aes-256-gcm", key(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(data), d.final()]).toString("utf8");
}