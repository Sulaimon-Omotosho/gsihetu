"use client";

import { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Eye, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import RevealOnScroll from "@/components/RevealOnScroll";
import CitationCopyButton from "@/components/CitationCopyButton";
import WordArticleBody from "@/components/public/WordArticleBody";
import {
  usePublicWordsQuery,
  useWordQuery,
  type WordRecord,
} from "@/hooks/use-words";
import { cn } from "@/lib/utils";

function formatDate(post: WordRecord): string {
  const raw = post.publishedAt ?? post.createdAt;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function ArticleSkeleton() {
  return (
    <div className="min-h-screen w-full bg-paper px-6 py-20">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="h-64 animate-pulse rounded-3xl border border-rule bg-paper-subtle" />
        <div className="h-96 animate-pulse rounded-3xl border border-rule bg-paper-subtle/70" />
      </div>
    </div>
  );
}

export default function WordArticleClient({ slug }: { slug: string }) {
  const {
    data: post,
    isLoading,
    isError,
    error,
    refetch,
  } = useWordQuery(slug, "public", {
    staleTime: 60_000,
  });

  const { data: archivePosts = [] } = usePublicWordsQuery(
    {},
    { staleTime: 60_000 },
  );

  const nextPost = useMemo(() => {
    if (!post || archivePosts.length === 0) return null;
    const ordered = [...archivePosts].sort(
      (a, b) =>
        new Date(b.publishedAt ?? b.createdAt).getTime() -
        new Date(a.publishedAt ?? a.createdAt).getTime(),
    );
    const currentIndex = ordered.findIndex(
      (item) => item.slug === post.slug || item.id === post.id,
    );
    if (currentIndex === -1) return ordered[0] ?? null;
    return ordered[(currentIndex + 1) % ordered.length] ?? null;
  }, [archivePosts, post]);

  if (isLoading) {
    return <ArticleSkeleton />;
  }

  if (isError || !post) {
    return (
      <div className="min-h-[70vh] w-full bg-paper px-6 py-20">
        <div className="mx-auto max-w-2xl rounded-3xl border border-rule bg-paper-subtle/60 p-10 text-center">
          <p className="font-serif text-3xl text-ink">Essay not available</p>
          <p className="mt-2 text-sm text-ink-muted">
            {error?.message ||
              "This posting may have been archived or does not exist."}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/words"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "rounded-full border-rule bg-paper px-6 font-mono text-[11px] uppercase tracking-[0.16em] text-ink",
              )}
            >
              Back to archive
            </Link>
            <button
              type="button"
              onClick={() => refetch()}
              className="cursor-pointer rounded-full bg-accent px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-paper transition-colors hover:bg-accent-hover"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const dateLabel = formatDate(post);
  const coverAlt = post.cover?.altText ?? post.cover?.alt ?? post.title;
  const citationText =
    post.citationApa ||
    post.citationChicago ||
    `${post.authorName} (${dateLabel}). ${post.title}. ${post.outletName || "Editorial Archive"}.`;

  return (
    <div className="w-full overflow-x-clip bg-paper text-ink">
      {/* Sleek Rounded Editorial Header */}
      <section className="w-full border-b border-rule bg-ink text-paper">
        <div className="mx-auto max-w-5xl px-6 py-12 md:py-16">
          <div className="rounded-3xl border border-white/12 bg-white/4 p-6 shadow-2xl shadow-black/25 sm:p-10">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <Link
                href="/words"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/80 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-paper"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>All essays</span>
              </Link>

              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className="rounded-full border-emerald-300/30 bg-emerald-400/10 px-3.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-emerald-200"
                >
                  {post.status.replace("_", " ")}
                </Badge>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/25 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/75">
                  <Eye className="h-3 w-3 text-emerald-300" />
                  {post.viewCount.toLocaleString()} reads
                </span>
              </div>
            </div>

            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-paper/70">
                <span className="text-emerald-300">
                  {post.category || "Essay"}
                </span>
                <span>/</span>
                <span>{dateLabel}</span>
                <span>/</span>
                <span className="text-paper">{post.authorName}</span>
                <span className="text-paper/55">
                  · {post.readingTimeMin} min read
                </span>
              </div>

              <h1 className="font-serif text-4xl leading-[1.04] tracking-tight text-paper sm:text-5xl md:text-6xl">
                {post.title}
              </h1>

              {post.subtitle && (
                <p className="font-serif text-xl italic text-emerald-200/90">
                  {post.subtitle}
                </p>
              )}

              <p className="max-w-3xl font-serif text-xl leading-relaxed text-paper/80 sm:text-2xl">
                {post.excerpt}
              </p>

              {post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] text-paper/75"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Article Body */}
      <article className="mx-auto max-w-5xl px-6 py-14 md:py-20">
        {post.cover?.url && (
          <RevealOnScroll>
            <figure className="mb-14 space-y-3">
              <div className="relative aspect-video w-full overflow-hidden rounded-3xl border border-rule bg-paper-subtle shadow-lg shadow-black/5">
                <Image
                  src={post.cover.url}
                  alt={coverAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 960px"
                  className="object-cover object-top contrast-105"
                />
              </div>
              <figcaption className="flex flex-wrap items-center justify-between gap-2 px-2 font-mono text-[11px] text-ink-muted">
                <span>{coverAlt}</span>
                <span>{post.outletName || "Editorial Archive"}</span>
              </figcaption>
            </figure>
          </RevealOnScroll>
        )}

        <div className="mx-auto max-w-3xl space-y-12">
          <WordArticleBody
            slug={post.slug}
            bodyMarkdown={post.bodyMarkdown ?? ""}
            pullQuote={post.pullQuote}
            authorName={post.authorName}
          />

          <RevealOnScroll>
            <section
              aria-label="Source citation"
              className="space-y-3 rounded-3xl border border-rule bg-paper-subtle/60 p-6 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-accent">
                  <FileText className="h-3.5 w-3.5" />
                  Archive Citation
                </span>
                <CitationCopyButton citation={citationText} />
              </div>
              <p className="font-mono text-xs leading-relaxed text-ink-muted">
                {citationText}
              </p>
            </section>
          </RevealOnScroll>
        </div>
      </article>

      {/* Next-Essay Rounded Navigation Band */}
      {nextPost && nextPost.slug !== post.slug && (
        <section className="w-full border-t border-rule bg-ink text-paper">
          <div className="mx-auto max-w-5xl px-6 py-14">
            <div className="flex flex-col justify-between gap-8 rounded-3xl border border-white/12 bg-white/4 p-7 sm:flex-row sm:items-center sm:p-9">
              <div className="space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-emerald-300">
                  Next in Words
                </p>
                <h2 className="font-serif text-2xl leading-snug text-paper sm:text-3xl">
                  {nextPost.title}
                </h2>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-paper/65">
                  {nextPost.category || "Essay"} · {nextPost.readingTimeMin} min
                  read
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-3">
                <Link
                  href="/words"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "rounded-full border-white/25 bg-transparent px-6 font-mono text-[11px] uppercase tracking-[0.16em] text-paper hover:border-paper hover:bg-paper hover:text-ink",
                  )}
                >
                  Index
                </Link>
                <Link
                  href={`/words/${nextPost.slug}`}
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "rounded-full bg-accent px-6 font-mono text-[11px] uppercase tracking-[0.16em] text-paper hover:bg-accent-hover",
                  )}
                >
                  Read next
                  <ArrowRight className="ml-2 h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
