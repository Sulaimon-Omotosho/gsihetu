"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { overviewKeys } from "@/lib/queries/overview-keys";

export { overviewKeys };

export interface OverviewStats {
  publishedPosts: number;
  draftPosts: number;
  pendingApprovals: number;
  booksCount: number;
  pressCount: number;
  activeUsers: number;
}

export interface RecentPostItem {
  id: string;
  title: string;
  status: string;
  updatedAt: string;
  slug: string;
}

export interface RecentAuditItem {
  id: string;
  action: string;
  entityType: string;
  actorName: string;
  createdAt: string;
}

export interface OverviewData {
  stats: OverviewStats;
  recentPosts: RecentPostItem[];
  recentAudit: RecentAuditItem[];
}

export async function fetchAdminOverview(): Promise<OverviewData> {
  const res = await fetch("/api/admin/overview", { cache: "no-store" });
  if (!res.ok) {
    const payload = await res.json().catch(() => null);
    throw new Error(payload?.error ?? "Failed to load overview metrics.");
  }
  const json = (await res.json()) as { data: OverviewData };
  return json.data;
}

export function useAdminOverviewQuery(
  options?: Omit<UseQueryOptions<OverviewData, Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: overviewKeys.detail,
    queryFn: fetchAdminOverview,
    staleTime: 30_000,
    ...options,
  });
}
