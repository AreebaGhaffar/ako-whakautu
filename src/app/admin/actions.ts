"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, destroySession } from "@/lib/auth";

const attempts = new Map<string, { count: number; until: number }>();
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

export async function login(_prev: string, form: FormData): Promise<string> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!email || !password || email.length > 200 || password.length > 200) {
    return "Invalid email or password";
  }

  const now = Date.now();
  let a = attempts.get(email);
  if (!a || a.until < now) a = { count: 0, until: now + 15 * 60 * 1000 };
  if (a.count >= 5) return "Too many attempts. Try again in 15 minutes.";
  a.count++;
  attempts.set(email, a);

  const admin = await db.admin.findUnique({ where: { email } });
  const ok = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
  if (!admin || !ok) return "Invalid email or password";

  attempts.delete(email);
  await createSession(admin.id);
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}