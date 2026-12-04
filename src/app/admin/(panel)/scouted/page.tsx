import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Get Scouted" };

const STATUSES = ["PENDING", "REVIEWING", "ACCEPTED", "REJECTED"] as const;
type Status = (typeof STATUSES)[number];

const LABEL: Record<Status, string> = {
  PENDING: "New",
  REVIEWING: "Reviewing",
  ACCEPTED: "Accepted",
  REJECTED: "Declined",
};

const photoCount = (raw: string | null) => {
  if (!raw) return 0;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
};

export default async function ScoutedPage({ searchParams }: PageProps<"/admin/scouted">) {
  await requireAdmin();
  const { status } = await searchParams;
  const filter = STATUSES.find((item) => item === status);

  const [applications, grouped] = await Promise.all([
    prisma.application.findMany({
      where: filter ? { status: filter } : undefined,
      orderBy: { createdAt: "desc" },
    }),
    prisma.application.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const counts = Object.fromEntries(grouped.map((row) => [row.status, row._count._all]));
  const total = grouped.reduce((sum, row) => sum + row._count._all, 0);

  return (
    <>
      <PageHeader
        title="Get Scouted"
        description={`${total} application${total === 1 ? "" : "s"} from the website. New ones are also emailed to info@three15management.com.`}
      />

      <nav className="scrollbar-none -mx-4 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <Filter href="/admin/scouted" label="All" count={total} active={!filter} />
        {STATUSES.map((item) => (
          <Filter
            key={item}
            href={`/admin/scouted?status=${item}`}
            label={LABEL[item]}
            count={counts[item] ?? 0}
            active={filter === item}
          />
        ))}
      </nav>

      {applications.length === 0 ? (
        <div className="admin-card mt-6 px-6 py-16 text-center text-sm text-zinc-500">No applications in this view.</div>
      ) : (
        <ul className="admin-card mt-6 divide-y divide-white/[0.06]">
          {applications.map((app) => (
            <li key={app.id}>
              <Link href={`/admin/scouted/${app.id}`} className="flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <span className="min-w-0">
                  <span className="block truncate font-medium">
                    {app.firstName} {app.lastName}
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-zinc-500">
                    {app.city} · {app.height} cm · {app.gender} · {photoCount(app.photos)} photo{photoCount(app.photos) === 1 ? "" : "s"}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-3 text-xs text-zinc-500">
                  <StatusBadge status={app.status} />
                  {app.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Filter({ href, label, count, active }: { href: string; label: string; count: number; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium",
        active ? "bg-white text-paper" : "text-zinc-400 hover:bg-white/[0.06] hover:text-white",
      )}
    >
      {label}
      <span className={cn("text-xs tabular-nums", active ? "text-zinc-500" : "text-zinc-600")}>{count}</span>
    </Link>
  );
}

function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 font-semibold",
        status === "PENDING" && "bg-clay/20 text-clay-light",
        status === "REVIEWING" && "bg-white/10 text-zinc-200",
        status === "ACCEPTED" && "bg-emerald-400/15 text-emerald-300",
        status === "REJECTED" && "bg-white/[0.04] text-zinc-500",
      )}
    >
      {LABEL[status]}
    </span>
  );
}
