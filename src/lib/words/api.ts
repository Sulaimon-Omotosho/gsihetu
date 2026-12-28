import type { PublishStatus } from "../../../generated/prisma/client";

export interface WordDto {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  status: PublishStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  authorId: string | null;
  authorName: string;
}

export interface UpsertWordInput {
  title: string;
  slug?: string;
  excerpt?: string | null;
  content: string;
  status?: PublishStatus;
  note?: string | null;
}

export function slugifyWordTitle(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

export function isPublishStatus(value: unknown): value is PublishStatus {
  return (
    value === "DRAFT" ||
    value === "FACT_CHECKED" ||
    value === "PUBLISHED" ||
    value === "ARCHIVED"
  );
}
