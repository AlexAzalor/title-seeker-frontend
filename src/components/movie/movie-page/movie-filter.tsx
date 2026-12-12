"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useModal } from "@/hooks/use-modal";

import { InfoIcon, Tag } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

import { TooltipWrapper } from "@/components/my-custom-ui/tooltip-wrapper";
import { Button } from "@/components/ui/button";

import { FilterEditForm } from "@/components/movie/movie-page/filter-edit-form";
import { FilterItemLink } from "@/components/movie/movie-page/filter-item-link";
import { GenreEditForm } from "@/components/movie/movie-page/genre-edit-form";

import {
  getActionTimes,
  getGenresSubgenres,
  getKeywords,
  getSpecifications,
  getSubgenresList,
} from "@/app/(app)/services/admin-api";

import {
  FilterEnum,
  type FilterItemOut,
  type GenreOut,
  type MovieFilterItem,
} from "@/orval_api/model";

const CustomModal = dynamic(
  () => import("@/components/my-custom-ui/custom-modal"),
  {
    ssr: false,
  },
);

type Props = {
  movieKey: string;
  data: MovieFilterItem[];
  filterKey: FilterEnum;
  subgenres?: MovieFilterItem[];
  isOwner: boolean;
};

export const MovieFilter = ({
  movieKey,
  data,
  filterKey,
  subgenres,
  isOwner,
}: Props) => {
  const t = useTranslations("Filters");
  const { isOpen, open, close } = useModal();
  const [filterData, setFilterData] = useState<FilterItemOut[]>([]);
  const [genreList, setGenreList] = useState<GenreOut[]>([]);

  const getFilterData = async () => {
    if (filterKey === FilterEnum.genre) {
      const res = await getGenresSubgenres();

      if (res.status === 200 && res.data) {
        setGenreList(res.data.genres);
        return;
      }
    }

    if (filterKey === FilterEnum.subgenre) {
      const res = await getSubgenresList();

      if (Array.isArray(res)) {
        setFilterData(res);
        return;
      }
    }

    if (filterKey === FilterEnum.specification) {
      const res = await getSpecifications();

      if (Array.isArray(res)) {
        setFilterData(res);
        return;
      }
    }

    if (filterKey === FilterEnum.keyword) {
      const res = await getKeywords();

      if (Array.isArray(res)) {
        setFilterData(res);
        return;
      }
    }

    if (filterKey === FilterEnum.action_time) {
      const res = await getActionTimes();

      if (Array.isArray(res)) {
        setFilterData(res);
        return;
      }
    }

    toast.error("Error");
  };

  const handleEdit = () => {
    open();
    getFilterData();
  };

  const isFilter =
    filterKey === FilterEnum.specification ||
    filterKey === FilterEnum.keyword ||
    filterKey === FilterEnum.action_time;

  return (
    <>
      <section
        className="ts-filter-group w-full min-w-0"
        data-filter-type={
          filterKey === FilterEnum.action_time ? "action-time" : filterKey
        }
      >
        <div className="ts-filter-heading flex min-h-10 items-center">
          <Tag className="ts-filter-category-icon size-4" aria-hidden="true" />
          {isOwner && filterKey !== FilterEnum.subgenre ? (
            <Button
              variant="link"
              onClick={handleEdit}
              className="p-0 text-left text-lg font-semibold text-inherit"
            >
              {t(`${filterKey}.name`)}
            </Button>
          ) : (
            <p className="text-lg font-semibold">{t(`${filterKey}.name`)}</p>
          )}

          <TooltipWrapper content={t(`${filterKey}.description`)}>
            <InfoIcon className="ts-filter-info size-4" />
          </TooltipWrapper>
          <span className="ts-filter-heading-line" aria-hidden="true" />
        </div>

        <FilterItemLink data={data} filterKey={filterKey} />
      </section>

      {isOpen && (
        <CustomModal isOpen={isOpen} onClose={close}>
          <div className="mb-2 flex items-center justify-center gap-2">
            <p
              className={cn(
                "base-neon-text text-2xl",
                filterKey === FilterEnum.genre && "movie-genre-text",
                filterKey === FilterEnum.specification && "movie-spec-text",
                filterKey === FilterEnum.keyword && "movie-keywords-text",
                filterKey === FilterEnum.action_time && "movie-act-time-text",
              )}
            >
              {t(`${filterKey}.name`)}
            </p>
            <TooltipWrapper content={t(`${filterKey}.description`)}>
              <InfoIcon className="h-4 w-4" />
            </TooltipWrapper>
          </div>

          {!!genreList.length && subgenres && (
            <GenreEditForm
              movieKey={movieKey}
              allGenres={genreList}
              selectedGenres={data}
              selectedSubgenres={subgenres}
            />
          )}

          {!!isFilter && (
            <FilterEditForm
              movieKey={movieKey}
              filterItems={filterData}
              selectedFilterItems={data}
              filterType={filterKey}
            />
          )}
        </CustomModal>
      )}
    </>
  );
};
