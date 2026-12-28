// "use client";

// import {
//   useMutation,
//   useQuery,
//   useQueryClient,
//   type UseQueryOptions,
// } from "@tanstack/react-query";
// import {
//   wordsKeys,
//   type WordPublishStatus,
//   type WordsListFilters,
// } from "@/lib/queries/words-keys";

// export { wordsKeys, type WordPublishStatus, type WordsListFilters };

// export interface WordCover {
//   id: string;
//   url: string;
//   alt: string | null;
//   altText: string | null;
// }

// export interface WordRecord {
//   id: string;
//   slug: string;
//   title: string;
//   subtitle: string | null;
//   excerpt: string;
//   bodyMarkdown?: string;
//   pullQuote: string | null;
//   category: string | null;
//   tags: string[];
//   readingTimeMin: number;
//   viewCount: number;
//   authorName: string;
//   outletName: string | null;
//   canonicalUrl: string | null;
//   citationApa: string | null;
//   citationChicago: string | null;
//   status: WordPublishStatus;
//   publishedAt: string | null;
//   scheduledFor: string | null;
//   createdAt: string;
//   updatedAt: string;
//   cover: WordCover | null;
// }

// export interface CreateWordPayload {
//   title: string;
//   slug?: string | null;
//   subtitle?: string | null;
//   excerpt?: string | null;
//   bodyMarkdown: string;
//   pullQuote?: string | null;
//   category?: string | null;
//   tags?: string[];
//   authorName?: string;
//   outletName?: string | null;
//   canonicalUrl?: string | null;
//   citationApa?: string | null;
//   citationChicago?: string | null;
//   sourceRef?: string | null;
//   verifierNote?: string | null;
//   status?: WordPublishStatus;
//   scheduledFor?: string | null;
//   coverId?: string | null;
//   note?: string;
// }

// export interface UpdateWordPayload extends Partial<CreateWordPayload> {
//   id: string;
// }

// async function parseApiError(res: Response, fallback: string): Promise<never> {
//   const payload = await res.json().catch(() => null);
//   throw new Error(payload?.error ?? fallback);
// }

// function buildWordsUrl(filters: WordsListFilters): string {
//   const params = new URLSearchParams();
//   if (filters.scope) params.set("scope", filters.scope);
//   if (filters.status && filters.status !== "ALL") {
//     params.set("status", filters.status);
//   }
//   if (filters.q?.trim()) params.set("q", filters.q.trim());
//   if (filters.category?.trim()) params.set("category", filters.category.trim());
//   if (filters.tag?.trim()) params.set("tag", filters.tag.trim());
//   const qs = params.toString();
//   return qs ? `/api/words?${qs}` : "/api/words";
// }

// export async function fetchWords(
//   filters: WordsListFilters = {},
// ): Promise<WordRecord[]> {
//   const res = await fetch(buildWordsUrl(filters), { cache: "no-store" });
//   if (!res.ok) await parseApiError(res, "Failed to load essays.");
//   const json = (await res.json()) as { data: WordRecord[] };
//   return json.data;
// }

// export async function fetchWordByIdOrSlug(
//   idOrSlug: string,
//   scope: "public" | "admin" = "public",
// ): Promise<WordRecord> {
//   const query = scope === "admin" ? "?scope=admin" : "";
//   const res = await fetch(
//     `/api/words/${encodeURIComponent(idOrSlug)}${query}`,
//     { cache: "no-store" },
//   );
//   if (!res.ok) await parseApiError(res, "Essay not found.");
//   const json = (await res.json()) as { data: WordRecord };
//   return json.data;
// }

// export function usePublicWordsQuery(
//   filters: Omit<WordsListFilters, "scope" | "status"> = {},
//   options?: Omit<UseQueryOptions<WordRecord[], Error>, "queryKey" | "queryFn">,
// ) {
//   const resolved: WordsListFilters = {
//     ...filters,
//     scope: "public",
//     status: "PUBLISHED",
//   };
//   return useQuery({
//     queryKey: wordsKeys.list(resolved),
//     queryFn: () => fetchWords(resolved),
//     ...options,
//   });
// }

// export function useAdminWordsQuery(
//   filters: Omit<WordsListFilters, "scope"> = {},
//   options?: Omit<UseQueryOptions<WordRecord[], Error>, "queryKey" | "queryFn">,
// ) {
//   const resolved: WordsListFilters = { ...filters, scope: "admin" };
//   return useQuery({
//     queryKey: wordsKeys.list(resolved),
//     queryFn: () => fetchWords(resolved),
//     ...options,
//   });
// }

// export function useWordQuery(
//   idOrSlug: string,
//   scope: "public" | "admin" = "public",
//   options?: Omit<UseQueryOptions<WordRecord, Error>, "queryKey" | "queryFn">,
// ) {
//   return useQuery({
//     queryKey: wordsKeys.detail(idOrSlug, scope),
//     queryFn: () => fetchWordByIdOrSlug(idOrSlug, scope),
//     enabled: Boolean(idOrSlug),
//     ...options,
//   });
// }

// export function useCreateWordMutation() {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: async (payload: CreateWordPayload) => {
//       const res = await fetch("/api/words", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!res.ok) await parseApiError(res, "Failed to create essay.");
//       const json = (await res.json()) as { data: WordRecord };
//       return json.data;
//     },
//     onSuccess: (created) => {
//       queryClient.invalidateQueries({ queryKey: wordsKeys.lists() });
//       queryClient.setQueryData(wordsKeys.detail(created.id, "admin"), created);
//       queryClient.setQueryData(
//         wordsKeys.detail(created.slug, "public"),
//         created,
//       );
//     },
//   });
// }

// export function useUpdateWordMutation() {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: async ({ id, ...payload }: UpdateWordPayload) => {
//       const res = await fetch(`/api/words/${encodeURIComponent(id)}`, {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!res.ok) await parseApiError(res, "Failed to update essay.");
//       const json = (await res.json()) as { data: WordRecord };
//       return json.data;
//     },
//     onSuccess: (updated) => {
//       queryClient.invalidateQueries({ queryKey: wordsKeys.lists() });
//       queryClient.invalidateQueries({ queryKey: wordsKeys.details() });
//       queryClient.setQueryData(wordsKeys.detail(updated.id, "admin"), updated);
//       queryClient.setQueryData(
//         wordsKeys.detail(updated.slug, "public"),
//         updated,
//       );
//     },
//   });
// }

// export function useDeleteWordMutation() {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: async (id: string) => {
//       const res = await fetch(`/api/words/${encodeURIComponent(id)}`, {
//         method: "DELETE",
//       });
//       if (!res.ok) await parseApiError(res, "Failed to delete essay.");
//       return id;
//     },
//     onSuccess: (id) => {
//       queryClient.invalidateQueries({ queryKey: wordsKeys.lists() });
//       queryClient.removeQueries({ queryKey: wordsKeys.detail(id, "admin") });
//     },
//   });
// }

"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import {
  wordsKeys,
  type WordPublishStatus,
  type WordsListFilters,
} from "@/lib/queries/words-keys";

export { wordsKeys, type WordPublishStatus, type WordsListFilters };

export interface WordCover {
  id: string;
  url: string;
  alt?: string | null;
  altText: string | null;
}

export interface WordRecord {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  excerpt: string;
  bodyMarkdown?: string;
  pullQuote: string | null;
  category: string | null;
  tags: string[];
  readingTimeMin: number;
  viewCount: number;
  authorName: string;
  outletName: string | null;
  canonicalUrl: string | null;
  citationApa: string | null;
  citationChicago: string | null;
  status: WordPublishStatus;
  publishedAt: string | null;
  scheduledFor: string | null;
  createdAt: string;
  updatedAt: string;
  coverId?: string | null;
  cover: WordCover | null;
}

export interface CreateWordPayload {
  title: string;
  slug?: string | null;
  subtitle?: string | null;
  excerpt?: string | null;
  bodyMarkdown: string;
  pullQuote?: string | null;
  category?: string | null;
  tags?: string[];
  authorName?: string;
  outletName?: string | null;
  canonicalUrl?: string | null;
  citationApa?: string | null;
  citationChicago?: string | null;
  sourceRef?: string | null;
  verifierNote?: string | null;
  status?: WordPublishStatus;
  scheduledFor?: string | null;
  coverId?: string | null;
  coverUrl?: string | null;
  coverAltText?: string | null;
  coverMimeType?: string | null;
  coverSizeBytes?: number | null;
  note?: string;
}

export interface UpdateWordPayload extends Partial<CreateWordPayload> {
  id: string;
}

async function parseApiError(res: Response, fallback: string): Promise<never> {
  const payload = await res.json().catch(() => null);
  throw new Error(payload?.error ?? fallback);
}

function buildWordsUrl(filters: WordsListFilters): string {
  const params = new URLSearchParams();
  if (filters.scope) params.set("scope", filters.scope);
  if (filters.status && filters.status !== "ALL") {
    params.set("status", filters.status);
  }
  if (filters.q?.trim()) params.set("q", filters.q.trim());
  if (filters.category?.trim()) params.set("category", filters.category.trim());
  if (filters.tag?.trim()) params.set("tag", filters.tag.trim());
  const qs = params.toString();
  return qs ? `/api/words?${qs}` : "/api/words";
}

export async function fetchWords(
  filters: WordsListFilters = {},
): Promise<WordRecord[]> {
  const res = await fetch(buildWordsUrl(filters), {
    cache: "no-store",
    credentials: "same-origin",
  });
  if (!res.ok) await parseApiError(res, "Failed to load essays.");
  const json = (await res.json()) as { data: WordRecord[] };
  return json.data;
}

export async function fetchWordByIdOrSlug(
  idOrSlug: string,
  scope: "public" | "admin" = "public",
): Promise<WordRecord> {
  const query = scope === "admin" ? "?scope=admin" : "";
  const res = await fetch(
    `/api/words/${encodeURIComponent(idOrSlug)}${query}`,
    {
      cache: "no-store",
      credentials: "same-origin",
    },
  );
  if (!res.ok) await parseApiError(res, "Essay not found.");
  const json = (await res.json()) as { data: WordRecord };
  return json.data;
}

export function usePublicWordsQuery(
  filters: Omit<WordsListFilters, "scope" | "status"> = {},
  options?: Omit<UseQueryOptions<WordRecord[], Error>, "queryKey" | "queryFn">,
) {
  const resolved: WordsListFilters = {
    ...filters,
    scope: "public",
    status: "PUBLISHED",
  };
  return useQuery({
    queryKey: wordsKeys.list(resolved),
    queryFn: () => fetchWords(resolved),
    ...options,
  });
}

export function useAdminWordsQuery(
  filters: Omit<WordsListFilters, "scope"> = {},
  options?: Omit<UseQueryOptions<WordRecord[], Error>, "queryKey" | "queryFn">,
) {
  const resolved: WordsListFilters = { ...filters, scope: "admin" };
  return useQuery({
    queryKey: wordsKeys.list(resolved),
    queryFn: () => fetchWords(resolved),
    ...options,
  });
}

export function useWordQuery(
  idOrSlug: string,
  scope: "public" | "admin" = "public",
  options?: Omit<UseQueryOptions<WordRecord, Error>, "queryKey" | "queryFn">,
) {
  const { enabled, ...restOptions } = options ?? {};
  return useQuery({
    queryKey: wordsKeys.detail(idOrSlug, scope),
    queryFn: () => fetchWordByIdOrSlug(idOrSlug, scope),
    ...restOptions,
    enabled: (enabled ?? true) && Boolean(idOrSlug),
  });
}

export function useCreateWordMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateWordPayload) => {
      const res = await fetch("/api/words", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      if (!res.ok) await parseApiError(res, "Failed to create essay.");
      const json = (await res.json()) as { data: WordRecord };
      return json.data;
    },
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: wordsKeys.lists() });
      queryClient.setQueryData(wordsKeys.detail(created.id, "admin"), created);
      if (created.status === "PUBLISHED") {
        queryClient.setQueryData(
          wordsKeys.detail(created.slug, "public"),
          created,
        );
      }
    },
  });
}

export function useUpdateWordMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...payload }: UpdateWordPayload) => {
      const res = await fetch(`/api/words/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      if (!res.ok) await parseApiError(res, "Failed to update essay.");
      const json = (await res.json()) as { data: WordRecord };
      return json.data;
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: wordsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: wordsKeys.details() });
      queryClient.setQueryData(wordsKeys.detail(updated.id, "admin"), updated);
      if (updated.status === "PUBLISHED") {
        queryClient.setQueryData(
          wordsKeys.detail(updated.slug, "public"),
          updated,
        );
      } else {
        queryClient.removeQueries({
          queryKey: wordsKeys.detail(updated.slug, "public"),
        });
      }
    },
  });
}

export function useDeleteWordMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/words/${encodeURIComponent(id)}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (!res.ok) await parseApiError(res, "Failed to delete essay.");
      return id;
    },
    onSuccess: (id) => {
      queryClient.invalidateQueries({ queryKey: wordsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: wordsKeys.details() });
      queryClient.removeQueries({ queryKey: wordsKeys.detail(id, "admin") });
    },
  });
}
