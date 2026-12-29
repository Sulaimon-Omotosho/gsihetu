export type WordPublishStatus =
  | "DRAFT"
  | "FACT_CHECKED"
  | "PUBLISHED"
  | "ARCHIVED";

export interface WordsListFilters {
  scope?: "public" | "admin";
  status?: "ALL" | WordPublishStatus;
  q?: string;
  category?: string;
  tag?: string;
}

export const wordsKeys = {
  all: ["words"] as const,
  lists: () => [...wordsKeys.all, "list"] as const,
  list: (filters: WordsListFilters = {}) =>
    [...wordsKeys.lists(), filters] as const,
  details: () => [...wordsKeys.all, "detail"] as const,
  detail: (idOrSlug: string, scope: "public" | "admin" = "public") =>
    [...wordsKeys.details(), scope, idOrSlug] as const,
};
