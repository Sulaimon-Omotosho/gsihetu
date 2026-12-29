import { z } from "zod";

export const quickCreateSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("post"),
    title: z.string().min(3, "Title must be at least 3 characters"),
    slug: z
      .string()
      .min(2)
      .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens"),
    excerpt: z.string().min(12, "Add a short editorial summary"),
    category: z.string().optional(),
    sourceRef: z.string().optional(),
  }),
  z.object({
    kind: z.literal("book"),
    title: z.string().min(2, "Book title is required"),
    slug: z
      .string()
      .min(2)
      .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens"),
    synopsis: z.string().min(12, "Add a brief synopsis"),
    publisher: z.string().optional(),
    sourceRef: z.string().optional(),
  }),
  z.object({
    kind: z.literal("press"),
    title: z.string().min(3, "Headline is required"),
    slug: z
      .string()
      .min(2)
      .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens"),
    outlet: z.string().min(2, "Outlet name is required"),
    url: z.string().url("Enter a valid https:// URL"),
    type: z.enum(["ARTICLE", "VIDEO_INTERVIEW"]).default("ARTICLE"),
    sourceRef: z.string().optional(),
  }),
]);

export type QuickCreateInput = z.infer<typeof quickCreateSchema>;
