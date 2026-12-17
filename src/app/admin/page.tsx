import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "./actions";

const links = [
  ["/admin/courses", "Manage courses"],
  ["/admin/registrations", "Registrations and fees"],
  ["/admin/content", "Edit home page"],
  ["/admin/settings", "Settings"],
];

export default async function AdminPage() {
  await requireAdmin();
  return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      {links.map(([href, label]) => (
        <Link key={href} href={href} className="mt-2 block underline">{label}</Link>
      ))}
      <form action={logout}>
        <button className="mt-4 rounded border px-4 py-2">Log out</button>
      </form>
    </main>
  );
}