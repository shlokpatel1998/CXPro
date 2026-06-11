import { z } from "zod";

export const SystemSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  parent_system_id: z.string().nullable().optional(),
});

export type System = z.infer<typeof SystemSchema>;

export const SystemArraySchema = z.array(SystemSchema);
