import { z } from "zod";
import { SortBy, SortOrder } from "@/orval_api/model";

export const PaginationParamsSchema = z.object({
  name: z.string().optional().default(""),
  page: z
    .string()
    .transform((val) => Number(val))
    .optional(),
  size: z
    .string()
    .transform((val) => Number(val))
    .optional(),
  sort_order: z.nativeEnum(SortOrder).optional(),
  sort_by: z.nativeEnum(SortBy).optional(),
});

const stringOrStringArray = z
  .union([z.string(), z.array(z.string())])
  .transform((val): string[] => (typeof val === "string" ? [val] : val));

export const FilterSchema = z.object({
  genre: stringOrStringArray.optional(),
  subgenre: stringOrStringArray.optional(),
  specification: stringOrStringArray.optional(),
  keyword: stringOrStringArray.optional(),
  action_time: stringOrStringArray.optional(),
  actor: stringOrStringArray.optional(),
  director: stringOrStringArray.optional(),
  character: stringOrStringArray.optional(),
  shared_universe: stringOrStringArray.optional(),
  visual_profile: stringOrStringArray.optional(),
  // Exclude filters
  exclude_genre: stringOrStringArray.optional(),
  exclude_subgenre: stringOrStringArray.optional(),
  exclude_specification: stringOrStringArray.optional(),
  exclude_keyword: stringOrStringArray.optional(),
  exclude_action_time: stringOrStringArray.optional(),
  exclude_actor: stringOrStringArray.optional(),
  exclude_director: stringOrStringArray.optional(),
  exclude_character: stringOrStringArray.optional(),
  exclude_shared_universe: stringOrStringArray.optional(),
  exclude_visual_profile: stringOrStringArray.optional(),
});

export const EnhanceSearchField = z.object({
  name: z.string().trim(),
  percentage_match: z.array(z.number()),
});

export const EnhanceSearchSchema = z.object({
  genres: z.array(EnhanceSearchField),
  subgenres: z.array(EnhanceSearchField),
  specifications: z.array(EnhanceSearchField),
  keywords: z.array(EnhanceSearchField),
  action_times: z.array(EnhanceSearchField),
  duration: z.array(z.number()).optional(),
});

export type EnhanceSearchSchemaType = z.infer<typeof EnhanceSearchSchema>;

export type EnhanceSearchType = z.infer<typeof EnhanceSearchField>;
