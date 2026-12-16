"use client";

import { use, type CSSProperties } from "react";
import Link from "next/link";
import { InfoIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { percentageMatchColor } from "../utils";

import { TooltipWrapper } from "@/components/my-custom-ui/tooltip-wrapper";
import { GenreContext } from "./genres-list";
import { FilterEnum, type MovieFilterItem } from "@/orval_api/model";

// Helper function to generate URL based on filter type and item
const generateUrl = (filterKey: FilterEnum, item: MovieFilterItem): string => {
  const value = "(10,100)";

  if (item.subgenre_parent_key) {
    return `/super-search/?genre=${item.subgenre_parent_key + encodeURIComponent(value)}&subgenre=${item.key + encodeURIComponent(value)}`;
  }
  return `/super-search/?${filterKey}=${item.key + encodeURIComponent(value)}`;
};

type Props = {
  filterKey: FilterEnum;
  data: MovieFilterItem[];
};

export const FilterItemLink = ({ filterKey, data }: Props) => {
  const { hoveredGenre, hoveredSubgenre, onMouseEnter, onMouseLeave } =
    use(GenreContext);

  return (
    <div
      aria-label="filter-item-link"
      className="ts-filter-items flex flex-wrap items-start"
    >
      {data.map((item) => (
        <Link
          href={generateUrl(filterKey, item)}
          className={cn(
            "ts-filter-brick ts-filter-crystal transition-[filter,transform] hover:-translate-y-0.5 hover:brightness-110",
            filterKey === FilterEnum.genre &&
              hoveredSubgenre === item.key &&
              "brightness-110",
            filterKey === FilterEnum.subgenre &&
              hoveredGenre === item.subgenre_parent_key &&
              "brightness-110",
          )}
          key={item.key}
          style={
            {
              "--ts-filter-fill": `${item.percentage_match}%`,
            } as CSSProperties & { "--ts-filter-fill": string }
          }
          onMouseEnter={
            onMouseEnter
              ? () => onMouseEnter(item.subgenre_parent_key || item.key)
              : undefined
          }
          onMouseLeave={onMouseLeave ? () => onMouseLeave(null) : undefined}
        >
          <div className="ts-filter-brick-content flex min-w-0 items-center">
            <span className="min-w-0 truncate" title={item.name}>
              {item.name}
            </span>
            <span className="ts-filter-percentage shrink-0">
              {item.percentage_match}%
            </span>
            <span className="ts-filter-value-divider" aria-hidden="true" />
            <TooltipWrapper
              content={percentageMatchColor(
                item.percentage_match,
                item.description,
                item.name,
              )}
            >
              <InfoIcon className="ts-filter-info size-4 shrink-0" />
            </TooltipWrapper>
          </div>
          <div
            className="ts-filter-progress"
            role="progressbar"
            aria-label={item.name}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={item.percentage_match}
          >
            <div className="ts-filter-progress-fill" />
          </div>
        </Link>
      ))}
    </div>
  );
};
