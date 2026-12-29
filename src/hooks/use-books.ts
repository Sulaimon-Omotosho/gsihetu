"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";

export type BookPublishStatus =
  | "DRAFT"
  | "FACT_CHECKED"
  | "PUBLISHED"
  | "ARCHIVED";

export interface BooksListFilters {
  scope?: "public" | "admin";
  status?: BookPublishStatus | "ALL";
  q?: string;
}

export interface BookCover {
  id: string;
  url: string;
  altText: string | null;
}

export interface BookRecord {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  synopsis: string;
  publisher: string | null;
  imprint: string | null;
  edition: string | null;
  isbn10: string | null;
  isbn13: string | null;
  pageCount: number | null;
  publishedDate: string | null;
  buyOrRefUrl: string | null;
  citationApa?: string | null;
  citationChicago?: string | null;
  sourceRef?: string | null;
  verifierNote?: string | null;
  status: BookPublishStatus;
  publishedAt: string | null;
  scheduledFor: string | null;
  coverId: string | null;
  cover: BookCover | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookPayload {
  title: string;
  slug?: string | null;
  subtitle?: string | null;
  synopsis: string;
  publisher?: string | null;
  imprint?: string | null;
  edition?: string | null;
  isbn10?: string | null;
  isbn13?: string | null;
  pageCount?: number | null;
  publishedDate?: string | null;
  buyOrRefUrl?: string | null;
  citationApa?: string | null;
  citationChicago?: string | null;
  sourceRef?: string | null;
  verifierNote?: string | null;
  status?: BookPublishStatus;
  scheduledFor?: string | null;
  coverId?: string | null;
  coverUrl?: string | null;
  coverAltText?: string | null;
  coverMimeType?: string | null;
  coverSizeBytes?: number | null;
  note?: string;
}

export interface UpdateBookPayload extends Partial<CreateBookPayload> {
  id: string;
}

export const booksKeys = {
  all: ["books"] as const,
  lists: () => [...booksKeys.all, "list"] as const,
  list: (filters: BooksListFilters) => [...booksKeys.lists(), filters] as const,
  details: () => [...booksKeys.all, "detail"] as const,
  detail: (idOrSlug: string, scope: "public" | "admin" = "public") =>
    [...booksKeys.details(), scope, idOrSlug] as const,
};

async function parseApiError(res: Response, fallback: string): Promise<never> {
  const payload = await res.json().catch(() => null);
  throw new Error(payload?.error ?? fallback);
}

function buildBooksUrl(filters: BooksListFilters): string {
  const params = new URLSearchParams();
  if (filters.scope) params.set("scope", filters.scope);
  if (filters.status && filters.status !== "ALL") {
    params.set("status", filters.status);
  }
  if (filters.q?.trim()) params.set("q", filters.q.trim());
  const qs = params.toString();
  return qs ? `/api/books?${qs}` : "/api/books";
}

export async function fetchBooks(
  filters: BooksListFilters = {},
): Promise<BookRecord[]> {
  const res = await fetch(buildBooksUrl(filters), {
    cache: "no-store",
    credentials: "same-origin",
  });
  if (!res.ok) await parseApiError(res, "Failed to load books.");
  const json = (await res.json()) as { data: BookRecord[] };
  return json.data;
}

export async function fetchBookByIdOrSlug(
  idOrSlug: string,
  scope: "public" | "admin" = "public",
): Promise<BookRecord> {
  const query = scope === "admin" ? "?scope=admin" : "";
  const res = await fetch(
    `/api/books/${encodeURIComponent(idOrSlug)}${query}`,
    { cache: "no-store", credentials: "same-origin" },
  );
  if (!res.ok) await parseApiError(res, "Book not found.");
  const json = (await res.json()) as { data: BookRecord };
  return json.data;
}

export function useAdminBooksQuery(
  filters: Omit<BooksListFilters, "scope"> = {},
  options?: Omit<UseQueryOptions<BookRecord[], Error>, "queryKey" | "queryFn">,
) {
  const resolved: BooksListFilters = { ...filters, scope: "admin" };
  return useQuery({
    queryKey: booksKeys.list(resolved),
    queryFn: () => fetchBooks(resolved),
    ...options,
  });
}

export function useBookQuery(
  idOrSlug: string,
  scope: "public" | "admin" = "public",
  options?: Omit<UseQueryOptions<BookRecord, Error>, "queryKey" | "queryFn">,
) {
  const { enabled, ...rest } = options ?? {};
  return useQuery({
    queryKey: booksKeys.detail(idOrSlug, scope),
    queryFn: () => fetchBookByIdOrSlug(idOrSlug, scope),
    ...rest,
    enabled: (enabled ?? true) && Boolean(idOrSlug),
  });
}

export function usePublicBooksQuery(
  filters: Omit<BooksListFilters, "scope" | "status"> = {},
  options?: Omit<UseQueryOptions<BookRecord[], Error>, "queryKey" | "queryFn">,
) {
  const resolved: BooksListFilters = {
    ...filters,
    scope: "public",
    status: "PUBLISHED",
  };
  return useQuery({
    queryKey: booksKeys.list(resolved),
    queryFn: () => fetchBooks(resolved),
    ...options,
  });
}

export function useCreateBookMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateBookPayload) => {
      const res = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      if (!res.ok) await parseApiError(res, "Failed to create book.");
      const json = (await res.json()) as { data: BookRecord };
      return json.data;
    },
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: booksKeys.lists() });
      queryClient.setQueryData(booksKeys.detail(created.id, "admin"), created);
    },
  });
}

export function useUpdateBookMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }: UpdateBookPayload) => {
      const res = await fetch(`/api/books/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      if (!res.ok) await parseApiError(res, "Failed to update book.");
      const json = (await res.json()) as { data: BookRecord };
      return json.data;
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: booksKeys.lists() });
      queryClient.invalidateQueries({ queryKey: booksKeys.details() });
      queryClient.setQueryData(booksKeys.detail(updated.id, "admin"), updated);
    },
  });
}

export function useDeleteBookMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/books/${encodeURIComponent(id)}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (!res.ok) await parseApiError(res, "Failed to delete book.");
      return id;
    },
    onSuccess: (id) => {
      queryClient.invalidateQueries({ queryKey: booksKeys.lists() });
      queryClient.invalidateQueries({ queryKey: booksKeys.details() });
      queryClient.removeQueries({ queryKey: booksKeys.detail(id, "admin") });
    },
  });
}
