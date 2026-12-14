"use client";

import { useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { Layers3, Pencil, SquareArrowOutUpRight } from "lucide-react";
import { useModal } from "@/hooks/use-modal";

import { Button } from "@/components/ui/button";
import { TooltipWrapper } from "@/components/my-custom-ui/tooltip-wrapper";
import { CrystalFacets } from "@/components/my-custom-ui/crystal-facets/crystal-facets";
import { VisualProfileEditForm } from "@/components/movie/movie-page/visual-profile.tsx/visual-profile-movie-edit-form";
import { VisualProfileChartMemo } from "@/components/movie/movie-page/visual-profile.tsx/visual-profile-chart";

import { getVisualProfileCategories } from "@/app/(app)/services/user-api";
import { Language, type VisualProfileData } from "@/orval_api/model";

const CustomModal = dynamic(
  () => import("@/components/my-custom-ui/custom-modal"),
  { ssr: false },
);

type Props = {
  radarData: VisualProfileData;
  isOwner?: boolean;
  movieKey: string;
};

export function VisualProfile({ movieKey, radarData, isOwner }: Props) {
  const { isOpen, open, close } = useModal();
  const [categories, setCategories] = useState<VisualProfileData[]>([]);

  const locale = useLocale();
  const lang = Language[locale as keyof typeof Language];
  const t = useTranslations("Rating.visualProfile");

  const getCategories = async () => {
    const res = await getVisualProfileCategories(lang);

    if (Array.isArray(res)) {
      setCategories(res);
    }
  };

  const handleEdit = () => {
    open();
    getCategories();
  };

  return (
    <>
      <section className="ts-surface-glass ts-vp-frame @container relative min-w-0 overflow-hidden p-4 sm:p-5 lg:p-6">
        <CrystalFacets />
        <div className="relative z-10">
          <header className="ts-vp-header -mx-4 -mt-4 mb-4 flex min-w-0 items-center justify-between gap-3 px-4 py-3 sm:-mx-5 sm:-mt-5 sm:px-5 lg:-mx-6 lg:-mt-6 lg:px-6">
            <div className="flex items-center gap-2">
              <span className="ts-vp-header-icon size-10 shrink-0 sm:size-11">
                <Layers3 aria-hidden="true" size={23} strokeWidth={1.6} />
              </span>
              <h2 className="min-w-0 flex-1 truncate text-lg font-semibold tracking-tight text-[var(--ts-vp-text)] sm:text-xl">
                {t("name")}
              </h2>
              <Link href="/help-center" className="mx-auto mr-auto">
                <SquareArrowOutUpRight size={16} />
              </Link>
            </div>

            {isOwner && (
              <Button
                aria-label={t("edit")}
                className="size-8 shrink-0 rounded-lg border border-[var(--ts-vp-border)] p-0 text-[var(--ts-vp-violet)] hover:bg-[var(--ts-vp-row-bg)]"
                onClick={handleEdit}
                variant="ghost"
              >
                <Pencil aria-hidden="true" size={16} />
              </Button>
            )}
          </header>

          <div className="mb-4 flex min-w-0 items-center justify-center gap-2">
            <Button
              asChild
              className="h-auto min-w-0 truncate p-0 text-lg font-semibold tracking-tight text-[var(--ts-vp-text)] hover:text-[var(--ts-vp-cyan)] sm:text-xl"
              variant="link"
            >
              <Link
                href={`/super-search?page=1&visual_profile=${radarData.key}`}
              >
                {radarData.name}
              </Link>
            </Button>

            <TooltipWrapper content={radarData.description} />
          </div>

          {radarData.criteria.length > 0 && (
            <div className="mx-auto w-full max-w-[560px]">
              <VisualProfileChartMemo
                criteria={radarData.criteria}
                lang={lang}
                profileStyle
              />
            </div>
          )}
        </div>
      </section>

      {isOpen && (
        <CustomModal isOpen={isOpen} onClose={close}>
          <VisualProfileEditForm
            movieKey={movieKey}
            visualProfileData={radarData}
            categories={categories}
          />
        </CustomModal>
      )}
    </>
  );
}
