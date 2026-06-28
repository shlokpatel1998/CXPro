import { z } from "zod";

export const ChecklistLevelSchema = z.enum(["L1", "L2", "L3", "L4", "L5"]);

export type ChecklistLevel = z.infer<typeof ChecklistLevelSchema>;

export const ChecklistStatusSchema = z.enum([
  "draft",
  "active",
  "in_progress",
  "awaiting_witness",
  "failed",
  "complete",
]);

export type ChecklistStatus = z.infer<typeof ChecklistStatusSchema>;

export const CitationSchema = z.object({
  docId: z.string(),
  page: z.number().int().positive(),
  excerpt: z.string().optional(),
});

export type Citation = z.infer<typeof CitationSchema>;

export const ChecklistStepSchema = z.object({
  id: z.string(),
  order: z.number().int().nonnegative(),
  description: z.string(),
  expected_result: z.string().optional(),
  citations: z.array(CitationSchema).default([]),
});

export type ChecklistStep = z.infer<typeof ChecklistStepSchema>;

export const ChecklistSchema = z.object({
  id: z.string(),
  title: z.string(),
  level: ChecklistLevelSchema,
  status: ChecklistStatusSchema,
  asset_id: z.string(),
  steps: z.array(ChecklistStepSchema).default([]),
  confidence: z.enum(["high", "medium", "low"]).optional(),
  citations: z.array(CitationSchema).default([]),
  ai_drafted: z.boolean().default(false),
  created_at: z.string().optional(),
});

export type Checklist = z.infer<typeof ChecklistSchema>;

export const ChecklistArraySchema = z.array(ChecklistSchema);
