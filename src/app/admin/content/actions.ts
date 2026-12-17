"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function saveContent(form: FormData) {
  await requireAdmin();
  for (const key of ["title", "intro", "button", "notes"]) {
    const value = String(form.get(key) ?? "").trim().slice(0, 3000);
    await db.siteContent.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  revalidatePath("/");
  redirect("/admin/content?saved=1");
}