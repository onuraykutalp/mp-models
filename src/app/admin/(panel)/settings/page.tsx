import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/PageHeader";
import { PasswordForm, ProfileForm } from "@/components/admin/SettingsForms";
import { requireAdmin } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const admin = await requireAdmin();
  return (
    <>
      <PageHeader title="Settings" description="Manage your admin account." />
      <div className="grid max-w-4xl gap-4 lg:grid-cols-2">
        <ProfileForm name={admin.name} email={admin.email} />
        <PasswordForm />
      </div>
      <section className="admin-card mt-4 max-w-4xl p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-zinc-100">Install as an app</h2>
        <p className="mt-1 text-xs text-zinc-500">
          Add the admin to your home screen for a full-screen app. It uses the same account and database as the website, so everything stays in sync.
        </p>
        <div className="mt-4 grid gap-4 text-sm text-zinc-300 sm:grid-cols-2">
          <div>
            <p className="font-medium text-zinc-100">iPhone / iPad (Safari)</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-zinc-400">
              <li>Open three15management.com/admin in Safari.</li>
              <li>Tap the Share button.</li>
              <li>Choose &ldquo;Add to Home Screen&rdquo;, then Add.</li>
            </ol>
          </div>
          <div>
            <p className="font-medium text-zinc-100">Android (Chrome)</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-zinc-400">
              <li>Open three15management.com/admin in Chrome.</li>
              <li>Tap the ⋮ menu.</li>
              <li>Choose &ldquo;Install app&rdquo; or &ldquo;Add to Home screen&rdquo;.</li>
            </ol>
          </div>
        </div>
      </section>
      {admin.lastLoginAt && (
        <p className="mt-6 text-xs text-zinc-500">
          Last sign-in:{" "}
          {admin.lastLoginAt.toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Istanbul" })}
        </p>
      )}
    </>
  );
}
