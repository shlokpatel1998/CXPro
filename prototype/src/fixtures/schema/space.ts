import { z } from "zod";

export const SpaceKindSchema = z.enum([
  "campus",
  "building",
  "floor",
  "data_hall",
  "rack_row",
  "room",
]);

export type SpaceKind = z.infer<typeof SpaceKindSchema>;

export const SpaceSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: SpaceKindSchema,
  parent_space_id: z.string().nullable().optional(),
});

export type Space = z.infer<typeof SpaceSchema>;

export const SpaceArraySchema = z.array(SpaceSchema);
