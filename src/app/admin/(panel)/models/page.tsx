import type { Metadata } from "next";
import Link from "next/link";
import { ModelsBoard } from "@/components/admin/ModelsBoard";
import { PageHeader } from "@/components/admin/PageHeader";
import { IconPlus } from "@/components/admin/icons";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/session";
import { resolveBoardParams } from "@/lib/utils";

export const metadata: Metadata = { title: "Models" };

export default async function AdminModelsPage({ searchParams }: PageProps<"/admin/models">) {
  await requireAdmin();
  const { category, board, saved } = await searchParams;
  const initial = resolveBoardParams(
    typeof category === "string" ? category : undefined,
    typeof board === "string" ? board : undefined,
  );
  // Talents have their own admin section — ignore talent deep-links here.
  const initialCategory = initial.division?.key === "TALENTS" ? undefined : initial.division?.key;
  const initialBoard = initialCategory ? initial.board?.key : undefined;

  const models = await prisma.model.findMany({
    where: { division: { not: "TALENTS" } },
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

  return (
    <>
      <PageHeader
        title="Models"
        description={`${models.length} models across Women, Men and Kids`}
        actions={
          <Link href="/admin/models/new" className="admin-btn-primary">
            <IconPlus width={16} height={16} />
            New model
          </Link>
        }
      />
      <ModelsBoard
        scope="models"
        models={models.map(({ _count, updatedAt, boards, ...m }) => ({
          ...m,
          boards: boards.length ? boards.map((b) => b.board) : m.board ? [m.board] : [],
          media: _count.images + _count.videos,
          updatedAt: updatedAt.toISOString(),
        }))}
        initialCategory={initialCategory}
        initialBoard={initialBoard}
        savedName={typeof saved === "string" ? saved : undefined}
      />
    </>
  );
}
