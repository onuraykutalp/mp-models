import type { Metadata } from "next";
import Link from "next/link";
import { ModelsBoard } from "@/components/admin/ModelsBoard";
import { PageHeader } from "@/components/admin/PageHeader";
import { IconPlus } from "@/components/admin/icons";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/session";
import { BOARDS, divisionInfo, resolveBoardParams } from "@/lib/utils";

export const metadata: Metadata = { title: "Talents" };

export default async function AdminTalentsPage({ searchParams }: PageProps<"/admin/talents">) {
  await requireAdmin();
  const { board, saved } = await searchParams;
  const talents = divisionInfo("TALENTS");
  const initial = resolveBoardParams(
    "talents",
    typeof board === "string" ? board : undefined,
  );

  const models = await prisma.model.findMany({
    where: { division: "TALENTS" },
    orderBy: [{ updatedAt: "desc" }],
    select: {
      id: true,
      slug: true,
      firstName: true,
      lastName: true,
      division: true,
      board: true,
      boards: { select: { board: true } },
      coverImage: true,
      height: true,
      city: true,
      nationality: true,
      featured: true,
      published: true,
      updatedAt: true,
      _count: { select: { images: true, videos: true } },
    },
  });

  const withBoards = models.map((m) => ({
    ...m,
    boardList: m.boards.length ? m.boards.map((b) => b.board) : m.board ? [m.board] : [],
  }));
  const counts = Object.fromEntries(
    talents.boards.map((b) => [b, withBoards.filter((m) => m.boardList.includes(b)).length]),
  );

  return (
    <>
      <PageHeader
        title="Talents"
        description={`${models.length} influencers, creators, artists and dancers`}
        actions={
          <Link href="/admin/talents/new" className="admin-btn-primary">
            <IconPlus width={16} height={16} />
            New talent
          </Link>
        }
      />

      <ul className="mb-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {talents.boards.map((b) => {
          const info = BOARDS[b];
          return (
            <li key={b}>
              <Link
                href={`/admin/talents/new?board=${info.slug}`}
                className="admin-card group flex h-full flex-col gap-2 p-4 transition-colors hover:border-white/20"
              >
                <span className="text-[11px] font-semibold tracking-[0.18em] text-zinc-500 uppercase">
                  {counts[b] ?? 0} live
                </span>
                <span className="font-medium group-hover:text-white">{info.label}</span>
                <span className="line-clamp-2 text-xs leading-relaxed text-zinc-500">{info.description}</span>
                <span className="mt-auto pt-2 text-xs font-semibold text-clay-light">Add +</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <ModelsBoard
        scope="talents"
        models={withBoards.map(({ _count, updatedAt, boards: _join, boardList, ...m }) => ({
          ...m,
          boards: boardList,
          media: _count.images + _count.videos,
          updatedAt: updatedAt.toISOString(),
        }))}
        initialCategory="TALENTS"
        initialBoard={initial.board?.key}
        savedName={typeof saved === "string" ? saved : undefined}
      />
    </>
  );
}
