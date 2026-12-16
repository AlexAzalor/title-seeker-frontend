"use client";

import { memo, useId } from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
} from "recharts";

import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Language, type VisualProfileCriterionData } from "@/orval_api/model";
import { COLORS } from "@/lib/colors";
import { cn } from "@/lib/utils";

type Props = {
  criteria: Pick<VisualProfileCriterionData, "name" | "rating">[];
  lang: Language;
  compact?: boolean;
  profileStyle?: boolean;
};

export const VisualProfileChart = ({
  criteria,
  lang,
  compact,
  profileStyle,
}: Props) => {
  const gradientId = useId().replace(/:/g, "");
  const chartConfig = {
    rating: {
      label: lang === Language.uk ? "Бал" : "Rating",
      color: COLORS.mainUiPurple,
    },
  } satisfies ChartConfig;

  return (
    <ChartContainer
      config={chartConfig}
      className={cn(
        "mx-auto aspect-square w-full p-0 2xl:w-full",
        compact ? "max-h-[260px]" : "max-h-[364px]",
        profileStyle && "max-h-[380px]",
      )}
    >
      <RadarChart data={criteria}>
        {profileStyle && (
          <defs>
            <linearGradient
              id={`${gradientId}-fill`}
              x1="0"
              y1="0"
              x2="1"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="var(--ts-vp-cyan)"
                stopOpacity={0.55}
              />
              <stop
                offset="100%"
                stopColor="var(--ts-vp-violet)"
                stopOpacity={0.65}
              />
            </linearGradient>
            <linearGradient
              id={`${gradientId}-stroke`}
              x1="0"
              y1="0"
              x2="1"
              y2="1"
            >
              <stop offset="0%" stopColor="var(--ts-vp-cyan)" />
              <stop offset="100%" stopColor="var(--ts-vp-violet)" />
            </linearGradient>
          </defs>
        )}
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent className="w-36" />}
        />

        <PolarAngleAxis
          dataKey="name"
          className="text-sm"
          axisLine={!profileStyle}
          tick={
            profileStyle
              ? {
                  fill: "var(--ts-vp-muted)",
                  fontSize: compact ? 11 : 13,
                  width: compact ? 90 : 120,
                }
              : {
                  fill: COLORS.lightGray,
                  fontSize: compact ? 12 : 16,
                  width: compact ? 90 : 140,
                }
          }
        />
        <PolarRadiusAxis
          domain={[0, 5]}
          axisLine={false}
          tickLine={false}
          tick={false}
        />
        <PolarGrid
          gridType="polygon"
          stroke={profileStyle ? "var(--ts-vp-grid)" : undefined}
        />
        <Radar
          dataKey="rating"
          fill={
            profileStyle ? `url(#${gradientId}-fill)` : "var(--color-rating)"
          }
          fillOpacity={profileStyle ? 1 : 0.6}
          stroke={profileStyle ? `url(#${gradientId}-stroke)` : undefined}
          strokeWidth={profileStyle ? 2 : undefined}
          dot={{
            r: profileStyle ? 3.5 : 4,
            fillOpacity: 1,
            ...(profileStyle && {
              fill: "var(--ts-vp-node)",
              stroke: "var(--ts-vp-cyan)",
              strokeWidth: 2,
            }),
          }}
        />
      </RadarChart>
    </ChartContainer>
  );
};

export const VisualProfileChartMemo = memo(VisualProfileChart);
