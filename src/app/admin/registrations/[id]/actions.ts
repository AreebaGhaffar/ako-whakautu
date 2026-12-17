"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function updateStudent(id: string, form: FormData) {
  await requireAdmin();
  const text = (k: string) => String(form.get(k) ?? "").trim().slice(0, 200);
  const studentName = text("studentName");
  const email = text("email");
  const phone = text("phone");
  if (!studentName || !email.includes("@") || !phone) {
    redirect(`/admin/registrations/${id}?result=invalid`);
  }
  await db.registration.update({
    where: { id },
    data: {
      studentName, email, phone,
      parentName: text("parentName") || null,
      className: text("className") || null,
    },
  });
  redirect(`/admin/registrations/${id}?result=saved`);
}

export async function removeRegistration(id: string) {
  await requireAdmin();
  const paid = await db.fee.count({
    where: { registrationId: id, OR: [{ paidAt: { not: null } }, { payments: { some: {} } }] },
  });
  if (paid) redirect(`/admin/registrations/${id}?result=haspaid`);
  await db.$transaction([
    db.fee.deleteMany({ where: { registrationId: id } }),
    db.registration.delete({ where: { id } }),
  ]);
  redirect("/admin/registrations");
}