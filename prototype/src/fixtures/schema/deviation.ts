import { z } from "zod";
import { CitationSchema } from "./checklist";

export const DeviationStatusSchema = z.enum([
  "proposed",
  "confirmed",
  "in_review",
  "accepted_as_built",
  "rework_required",
  "closed",
]);

export type DeviationStatus = z.infer<typeof DeviationStatusSchema>;

export const DeviationSchema = z.object({
  id: z.string(),
  tag: z.string(),
  title: z.string(),
  description: z.string(),
  status: DeviationStatusSchema,
  asset_id: z.string(),
  checklist_instance_id: z.string(),
  step_id: z.string().optional(),
  ai_proposed: z.boolean().default(false),
  ai_reasoning: z.string().optional(),
  confidence: z.enum(["high", "medium", "low"]).optional(),
  citations: z.array(CitationSchema).default([]),
  draft_rfi_title: z.string().optional(),
  draft_rfi_body: z.string().optional(),
  created_at: z.string().optional(),
  resolved_at: z.string().optional(),
});

export type Deviation = z.infer<typeof DeviationSchema>;

export const DeviationArraySchema = z.array(DeviationSchema);
