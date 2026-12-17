import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { SETTING_NAMES, getSetting } from "@/lib/settings";
import { saveSettings } from "./actions";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ result?: string }>;
}) {
  await requireAdmin();
  const { result } = await searchParams;
  const fields = await Promise.all(
    SETTING_NAMES.map(async (name) => ({ name, set: !!(await getSetting(name)) })),
  );
  const input = "w-full rounded border p-3";

  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <Link href="/admin" className="underline">← Dashboard</Link>
      <h1 className="text-2xl font-bold">Settings</h1>
      {result === "saved" && <p role="status">Saved.</p>}
      {result === "wrong" && <p role="alert" className="text-red-600">Wrong password.</p>}
      <p className="text-sm">
        In Stripe, set the webhook address to your site followed by /api/stripe/webhook.
        Leave a box empty to keep the current value.
      </p>
      <form action={saveSettings} className="space-y-3">
        {fields.map((f) => (
          <label key={f.name} className="block">
            {f.name} ({f.set ? "configured" : "not set"})
            <input name={f.name} type="password" autoComplete="off" className={input} />
          </label>
        ))}
        <input name="password" type="password" required
          placeholder="Your login password" className={input} />
        <button className="rounded bg-teal-800 px-4 py-2 text-white">Save</button>
      </form>
    </main>
  );
}