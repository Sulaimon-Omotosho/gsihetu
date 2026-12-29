"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";

export type PressTypeValue = "ARTICLE" | "VIDEO";
export type PressPublishStatus =
  | "DRAFT"
  | "FACT_CHECKED"
  | "PUBLISHED"
  | "ARCHIVED";

export interface PressMediaAsset {
  id: string;
  url: string;
  altText: string;
  credit: string | null;
  focalPoint: string;
}

export interface PressThumbnailInput {
  url: string;
  altText?: string | null;
  credit?: string | null;
  focalPoint?: string | null;
  mimeType?: string | null;
  sizeBytes?: number | null;
}

export interface PressEntry {
  id: string;
  slug: string;
  type: PressTypeValue;
  title: string;
  outlet: string;
  url: string;
  summary: string | null;
  topic: string | null;
  publishedDate: string | null;
  durationSec: number | null;
  isFeatured: boolean;
  isBroken: boolean;
  httpStatus: number | null;
  citationApa?: string | null;
  citationChicago?: string | null;
  sourceRef?: string | null;
  verifierNote?: string | null;
  status: string;
  updatedAt: string;
  thumbnailId: string | null;
  thumbnail: PressMediaAsset | null;
  thumbnailUrl: string | null;
}

export interface PressFilters {
  scope?: "admin" | "public";
  type?: PressTypeValue | "ALL";
  status?: PressPublishStatus | "ALL";
  q?: string;
}

export interface UpsertPressInput {
  id?: string;
  title: string;
  slug?: string;
  type: PressTypeValue;
  outlet: string;
  url: string;
  summary?: string | null;
  topic?: string | null;
  publishedDate?: string | null;
  durationSec?: number | null;
  isFeatured?: boolean;
  citationApa?: string | null;
  citationChicago?: string | null;
  sourceRef?: string | null;
  verifierNote?: string | null;
  status: PressPublishStatus;
  thumbnailId?: string | null;
  thumbnail?: PressThumbnailInput | null;
}

export const pressKeys = {
  all: ["press"] as const,
  lists: () => [...pressKeys.all, "list"] as const,
  list: (filters: PressFilters) => [...pressKeys.lists(), filters] as const,
};

async function fetchPress(filters: PressFilters): Promise<PressEntry[]> {
  const params = new URLSearchParams();
  if (filters.scope) params.set("scope", filters.scope);
  if (filters.type && filters.type !== "ALL") params.set("type", filters.type);
  if (filters.status && filters.status !== "ALL")
    params.set("status", filters.status);
  if (filters.q?.trim()) params.set("q", filters.q.trim());

  const query = params.toString();
  const res = await fetch(`/api/press${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error ?? "Failed to load press items.");
  }
  return data.items ?? [];
}

export function useAdminPressQuery(
  filters: Omit<PressFilters, "scope"> = {},
  options?: Omit<UseQueryOptions<PressEntry[], Error>, "queryKey" | "queryFn">,
) {
  const resolved: PressFilters = { ...filters, scope: "admin" };
  return useQuery({
    queryKey: pressKeys.list(resolved),
    queryFn: () => fetchPress(resolved),
    ...options,
  });
}

export function usePublicPressQuery(
  filters: Omit<PressFilters, "scope" | "status"> = {},
  options?: Omit<UseQueryOptions<PressEntry[], Error>, "queryKey" | "queryFn">,
) {
  const resolved: PressFilters = {
    ...filters,
    scope: "public",
    status: "PUBLISHED",
  };
  return useQuery({
    queryKey: pressKeys.list(resolved),
    queryFn: () => fetchPress(resolved),
    ...options,
  });
}

export function useCreatePressMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpsertPressInput): Promise<PressEntry> => {
      const res = await fetch("/api/press", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to create press item.");
      }
      return data.item;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: pressKeys.all }),
  });
}

export function useUpdatePressMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...input
    }: Partial<UpsertPressInput> & { id: string }): Promise<PressEntry> => {
      const res = await fetch(`/api/press/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to update press item.");
      }
      return data.item;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: pressKeys.all }),
  });
}

export function useDeletePressMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/press/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to delete press item.");
      }
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: pressKeys.all }),
  });
}
