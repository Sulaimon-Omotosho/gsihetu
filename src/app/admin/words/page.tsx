import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { prisma, requireAdmin } from "@/lib/auth";
import { wordsKeys, type WordPublishStatus } from "@/lib/queries/words-keys";
import AdminWordsClient from "@/components/admin/AdminWordsClient";

export const metadata: Metadata = {
  title: "Words & Essays",
};

interface AdminCacheWordRecord {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  excerpt: string;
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
  cover: { id: string; url: string; altText: string | null } | null;
}

async function loadAdminWordsForCache(): Promise<AdminCacheWordRecord[]> {
  const posts = await prisma.blogPost.findMany({
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      subtitle: true,
      excerpt: true,
      pullQuote: true,
      category: true,
      tags: true,
      readingTimeMin: true,
      viewCount: true,
      authorName: true,
      outletName: true,
      canonicalUrl: true,
      citationApa: true,
      citationChicago: true,
      status: true,
      publishedAt: true,
      scheduledFor: true,
      createdAt: true,
      updatedAt: true,
      cover: { select: { id: true, url: true, altText: true } },
      author: { select: { name: true, email: true } },
    },
  });

  return posts.map((post) => ({
    id: post.id,
    slug: post.slug,
    title: post.title,
    subtitle: post.subtitle,
    excerpt: post.excerpt,
    pullQuote: post.pullQuote,
    category: post.category,
    tags: post.tags,
    readingTimeMin: post.readingTimeMin,
    viewCount: post.viewCount,
    authorName: post.author?.name || post.author?.email || post.authorName,
    outletName: post.outletName,
    canonicalUrl: post.canonicalUrl,
    citationApa: post.citationApa,
    citationChicago: post.citationChicago,
    status: post.status as WordPublishStatus,
    publishedAt: post.publishedAt ? post.publishedAt.toISOString() : null,
    scheduledFor: post.scheduledFor ? post.scheduledFor.toISOString() : null,
    createdAt: post.createdAt.toISOString(),
    updatedAt: post.updatedAt.toISOString(),
    cover: post.cover,
  }));
}

async function AdminWordsContent() {
  await connection();
  // await requireAdmin();

  const session = await requireAdmin();

  const queryClient = new QueryClient();
  const filters = { status: "ALL" as const, scope: "admin" as const };

  await queryClient.prefetchQuery({
    queryKey: wordsKeys.list(filters),
    queryFn: loadAdminWordsForCache,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <AdminWordsClient
        initialPosts={[]}
        currentUserRole={String(session.user?.role ?? "")}
      />
    </HydrationBoundary>
  );
}

export default function AdminWordsPage() {
  return (
    <Suspense fallback={<div className="h-64 border border-rule bg-paper" />}>
      <AdminWordsContent />
    </Suspense>
  );
}
