import { z } from "zod";

export const DocumentTypeSchema = z.enum([
  "drawing",
  "spec",
  "submittal_pdf",
  "opr",
  "bod",
  "sequence_of_operations",
  "cut_sheet",
  "o_and_m_manual",
  "photo",
  "datalog",
  "schedule_xlsx",
  "report",
]);

export type DocumentType = z.infer<typeof DocumentTypeSchema>;

export const DocumentPageSchema = z.object({
  page: z.number().int().positive(),
  summary: z.string().optional(),
});

export type DocumentPage = z.infer<typeof DocumentPageSchema>;

export const DocumentSchema = z.object({
  id: z.string(),
  title: z.string(),
  doc_type: DocumentTypeSchema,
  version: z.string(),
  last_updated: z.string(),
  pages: z.array(DocumentPageSchema).default([]),
  description: z.string().optional(),
});

export type Document = z.infer<typeof DocumentSchema>;

export const DocumentArraySchema = z.array(DocumentSchema);
