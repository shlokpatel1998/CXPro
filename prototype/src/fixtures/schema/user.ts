import { z } from "zod";

export const PersonaKeySchema = z.enum([
  "cm",
  "oca",
  "cx_engineer",
  "field_tech",
]);

export type PersonaKey = z.infer<typeof PersonaKeySchema>;

export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  persona: PersonaKeySchema,
  avatar_initials: z.string(),
  avatar_color: z.string(),
  title: z.string().optional(),
  organization: z.string().optional(),
});

export type User = z.infer<typeof UserSchema>;

export const UserArraySchema = z.array(UserSchema);
