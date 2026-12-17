"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { SETTING_NAMES, setSetting } from "@/lib/settings";

export async function saveSettings(form: FormData) {
  const id = await requireAdmin();
  const admin = await db.admin.findUnique({ where: { id } });
  const password = String(form.get("password") ?? "");
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
    redirect("/admin/settings?result=wrong");
  }
  for (const name of SETTING_NAMES) {
    const value = String(form.get(name) ?? "").trim();
    if (value) await setSetting(name, value);
  }
  redirect("/admin/settings?result=saved");
}