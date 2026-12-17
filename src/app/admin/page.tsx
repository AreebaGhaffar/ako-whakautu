import { requireAdmin } from "@/lib/auth";
import { logout } from "./actions";

export default async function AdminPage() {
  await requireAdmin();
  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <a href="/admin/courses" className="mt-4 block underline">Manage courses</a>
      <a href="/admin/registrations" className="mt-2 block underline">Registrations and fees</a>
      <a href="/admin/content" className="mt-2 block underline">Edit home page</a>
      <a href="/admin/settings" className="mt-2 block underline">Settings</a>
      <form action={logout}>
        <button className="mt-4 rounded border px-4 py-2">Log out</button>
      </form>
    </main>
  );
}