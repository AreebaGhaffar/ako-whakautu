"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function saveCourse(form: FormData) {
  await requireAdmin();

  const text = (k: string) => String(form.get(k) ?? "").trim();
  const id = text("id");
  const name = text("name");
  const description = text("description");
  const schedule = text("schedule");
  const fee = text("fee");

  if (!name || name.length > 100 || description.length > 500 ||
      schedule.length > 100 || !/^\d{1,6}(\.\d{1,2})?$/.test(fee)) {
    redirect("/admin/courses?error=1");
  }

  const data = {
    name,
    description: description || null,
    schedule: schedule || null,
    feeCents: Math.round(Number(fee) * 100),
    active: form.get("active") === "on",
  };

  if (id) await db.course.update({ where: { id }, data });
  else await db.course.create({ data });

  revalidatePath("/admin/courses");
  redirect("/admin/courses");
}