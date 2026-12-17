"use server";
import { payPath } from "@/lib/paylink";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";

export async function register(form: FormData) {
  const text = (k: string) => String(form.get(k) ?? "").trim();

  if (text("website")) redirect("/register?done=1"); // spam trap

  const studentName = text("studentName");
  const parentName = text("parentName");
  const email = text("email").toLowerCase();
  const phone = text("phone");
  const className = text("className");
  const courseId = text("courseId");

  if (!studentName || studentName.length > 100 || parentName.length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200 ||
      !/^[+\d\s()-]{7,20}$/.test(phone) || className.length > 50) {
    redirect("/register?error=1");
  }

  const course = await db.course.findFirst({
    where: { id: courseId, active: true },
  });
  if (!course) redirect("/register?error=1");

  const reg = await db.registration.create({
    include: { fees: true },
    data: {
      studentName,
      parentName: parentName || null,
      email,
      phone,
      className: className || null,
      courseId: course.id,
      fees: {
        create: {
          amountCents: course.feeCents,
          currency: course.currency,
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      },
    },
  });

  redirect(payPath(reg.fees[0].id));
}