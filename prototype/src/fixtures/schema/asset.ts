import { z } from "zod";

export const LifecycleStateSchema = z.enum([
  "pre_install",
  "installed",
  "energized",
  "commissioned",
  "beneficial_use",
  "spare",
  "retired",
]);

export type LifecycleState = z.infer<typeof LifecycleStateSchema>;

export const PointSchema = z.object({
  id: z.string(),
  label: z.string(),
  isa_tag: z.string().optional(),
  signal_type: z.string().optional(),
  range: z.string().optional(),
  units: z.string().optional(),
});

export type Point = z.infer<typeof PointSchema>;

export const AssetSchema = z.object({
  id: z.string(),
  tag: z.string(),
  asset_type: z.string(),
  manufacturer: z.string().optional(),
  model: z.string().optional(),
  serial: z.string().optional(),
  lifecycle_state: LifecycleStateSchema,
  parent_asset_id: z.string().nullable().optional(),
  parent_space_id: z.string().nullable().optional(),
  system_ids: z.array(z.string()).default([]),
  points: z.array(PointSchema).default([]),
  nameplate: z.record(z.string(), z.unknown()).optional(),
});

export type Asset = z.infer<typeof AssetSchema>;

export const AssetArraySchema = z.array(AssetSchema);
