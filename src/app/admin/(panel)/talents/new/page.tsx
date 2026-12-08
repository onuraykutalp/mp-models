import type { Metadata } from "next";
import Link from "next/link";
import { ModelForm } from "@/components/admin/ModelForm";
import { EMPTY_MODEL } from "@/lib/model-form";
import { PageHeader } from "@/components/admin/PageHeader";
import { IconArrowLeft } from "@/components/admin/icons";
import { getAppearanceSuggestions } from "@/lib/admin";
import { requireAdmin } from "@/lib/auth/session";
import { BOARDS, divisionInfo, resolveBoardParams } from "@/lib/utils";

export const metadata: Metadata = { title: "New talent" };

export default async function NewTalentPage({ searchParams }: PageProps<"/admin/talents/new">) {
  await requireAdmin();
  const { board: boardSlug } = await searchParams;
  const talents = divisionInfo("TALENTS");
  const { board } = resolveBoardParams("talents", typeof boardSlug === "string" ? boardSlug : undefined);
  const selected = board?.key ?? talents.boards[0];

  return (
    <>
      <Link href="/admin/talents" className="mb-4 inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white">
        <IconArrowLeft width={16} height={16} /> Talents
      </Link>
      <PageHeader
        title={selected ? `New ${BOARDS[selected].label.replace(/s$/, "")}` : "New talent"}
        description={selected ? BOARDS[selected].description : "Pick a talent category and fill in the profile."}
      />
      <ModelForm
        lockDivision="TALENTS"
        initial={{
          ...EMPTY_MODEL,
          division: "TALENTS",
          boards: selected ? [selected] : [],
        }}
        suggestions={await getAppearanceSuggestions()}
      />
    </>
  );
}
