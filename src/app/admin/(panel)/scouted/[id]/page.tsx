import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { setApplicationStatus } from "@/app/admin/actions";
import { PageHeader } from "@/components/admin/PageHeader";
import { IconArrowLeft } from "@/components/admin/icons";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

const STATUSES = ["PENDING", "REVIEWING", "ACCEPTED", "REJECTED"] as const;

const LABEL: Record<(typeof STATUSES)[number], string> = {
  PENDING: "New",
  REVIEWING: "Reviewing",
  ACCEPTED: "Accepted",
  REJECTED: "Declined",
};

const photosOf = (raw: string | null) => {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((url): url is string => typeof url === "string") : [];
  } catch {
    return [];
  }
};

export async function generateMetadata({ params }: PageProps<"/admin/scouted/[id]">): Promise<Metadata> {
  const app = await prisma.application.findUnique({ where: { id: (await params).id } });
  return { title: app ? `${app.firstName} ${app.lastName}` : "Application" };
}

export default async function ScoutedDetailPage({ params }: PageProps<"/admin/scouted/[id]">) {
  await requireAdmin();
  const app = await prisma.application.findUnique({ where: { id: (await params).id } });
  if (!app) notFound();

  const photos = photosOf(app.photos);
  const age = Math.floor((Date.now() - app.birthDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
  const fields: [string, string][] = [
    ["Email", app.email],
    ["Phone", app.phone],
    ["Date of birth", `${app.birthDate.toISOString().slice(0, 10)} · ${age}`],
    ["Gender", app.gender],
    ["Height", `${app.height} cm`],
    ["City", app.city],
    ["Instagram", app.instagram || "—"],
  ];

  return (
    <>
      <Link href="/admin/scouted" className="mb-4 inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white">
        <IconArrowLeft width={16} height={16} /> Get Scouted
      </Link>
      <PageHeader
        title={`${app.firstName} ${app.lastName}`}
        description={`Applied ${app.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} · ${LABEL[app.status]}`}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-6">
          <section className="admin-card p-5 sm:p-6">
            <dl className="grid gap-4 sm:grid-cols-2">
              {fields.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[11px] font-semibold tracking-[0.16em] text-zinc-500 uppercase">{label}</dt>
                  <dd className="mt-1 text-sm">
                    {label === "Email" ? (
                      <a href={`mailto:${value}`} className="underline underline-offset-2 hover:text-clay-light">
                        {value}
                      </a>
                    ) : label === "Instagram" && app.instagram ? (
                      <a
                        href={`https://instagram.com/${app.instagram.replace(/^@/, "")}`}
                        target="_blank"
                        rel="noreferrer"
                        className="underline underline-offset-2 hover:text-clay-light"
                      >
                        {value}
                      </a>
                    ) : (
                      value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            {app.message && (
              <div className="mt-6 border-t border-white/[0.06] pt-5">
                <p className="text-[11px] font-semibold tracking-[0.16em] text-zinc-500 uppercase">About</p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-zinc-200">{app.message}</p>
              </div>
            )}
          </section>

          <section className="admin-card p-5 sm:p-6">
            <h2 className="font-semibold">Photos</h2>
            {photos.length === 0 ? (
              <p className="mt-3 text-sm text-zinc-500">No photos were attached.</p>
            ) : (
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {photos.map((url) => (
                  <li key={url}>
                    <a href={url} target="_blank" rel="noreferrer" className="block aspect-[3/4] overflow-hidden rounded-xl border border-white/[0.07]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt="" className="size-full object-cover" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="admin-card h-fit space-y-2 p-5">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-zinc-500 uppercase">Status</p>
          {STATUSES.map((status) => (
            <form key={status} action={setApplicationStatus}>
              <input type="hidden" name="id" value={app.id} />
              <input type="hidden" name="status" value={status} />
              <button
                type="submit"
                className={cn(
                  "h-10 w-full rounded-xl border text-sm font-medium transition-colors",
                  app.status === status
                    ? "border-white/30 bg-white/10 text-white"
                    : "border-white/10 text-zinc-400 hover:border-white/25 hover:text-white",
                )}
              >
                {LABEL[status]}
              </button>
            </form>
          ))}
        </aside>
      </div>
    </>
  );
}
