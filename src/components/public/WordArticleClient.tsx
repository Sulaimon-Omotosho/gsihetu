"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Eye,
  FileText,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import RevealOnScroll from "@/components/RevealOnScroll";
import CitationCopyButton from "@/components/CitationCopyButton";
import WordArticleBody from "@/components/public/WordArticleBody";
// import { ReaderSkeleton } from "@/app/words/[slug]/page";
import {
  usePublicWordsQuery,
  useWordQuery,
  type WordRecord,
} from "@/hooks/use-words";
import { cn } from "@/lib/utils";
import { ReaderSkeleton } from "@/app/(public)/words/[slug]/page";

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

export default function WordArticleClient({ slug }: { slug: string }) {
  const [progress, setProgress] = useState(0);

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

  useEffect(() => {
    function onScroll() {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - doc.clientHeight;
      if (scrollable <= 0) {
        setProgress(0);
        return;
      }
      setProgress(
        Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)),
      );
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [slug]);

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
    return <ReaderSkeleton />;
  }

  if (isError || !post) {
    return (
      <div className="min-h-[70vh] w-full bg-paper px-6 py-20">
        <div className="mx-auto max-w-2xl rounded-[2rem] border border-rule bg-gradient-to-b from-paper-subtle/75 to-paper p-10 text-center shadow-sm">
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
                "rounded-full border-rule bg-paper px-6 font-mono text-[11px] uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink",
              )}
            >
              Back to archive
            </Link>
            <button
              type="button"
              onClick={() => refetch()}
              className="cursor-pointer rounded-full bg-accent px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-paper transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-hover"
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
      {/* Subtle Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 z-50 h-1 w-full bg-transparent"
      >
        <div
          className="h-full bg-gradient-to-r from-emerald-400 via-accent to-emerald-300 transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Sleek Rounded Editorial Header */}
      <section className="relative w-full overflow-hidden border-b border-rule bg-ink text-paper">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-emerald-400/12 blur-3xl"
        />

        <div className="relative mx-auto max-w-5xl px-6 py-12 md:py-16">
          <div className="rounded-[2rem] border border-white/12 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6 shadow-2xl shadow-black/30 backdrop-blur-md sm:p-10">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <Link
                href="/words"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/80 transition-all duration-200 hover:-translate-x-0.5 hover:border-white/35 hover:bg-white/10 hover:text-paper"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>All essays</span>
              </Link>

              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className="rounded-full border-emerald-300/35 bg-emerald-400/12 px-3.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-emerald-200"
                >
                  <Sparkles className="mr-1.5 h-3 w-3" />
                  {post.status.replace("_", " ")}
                </Badge>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/80">
                  <Eye className="h-3 w-3 text-emerald-300" />
                  {post.viewCount.toLocaleString()} reads
                </span>
              </div>
            </div>

            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-paper/75">
                <span className="rounded-full border border-emerald-300/25 bg-emerald-400/10 px-3 py-1 text-emerald-300">
                  {post.category || "Essay"}
                </span>
                {dateLabel && (
                  <span className="rounded-full border border-white/12 bg-white/5 px-3 py-1">
                    {dateLabel}
                  </span>
                )}
                <span className="rounded-full border border-white/12 bg-white/5 px-3 py-1 text-paper">
                  {post.authorName}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/5 px-3 py-1 text-paper/75">
                  <Clock className="h-3 w-3 text-emerald-300" />
                  {post.readingTimeMin} min read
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
                    <Link
                      key={tag}
                      href={`/words?tag=${encodeURIComponent(tag)}`}
                      className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1 font-mono text-[10px] text-paper/80 transition-colors hover:border-emerald-300/50 hover:bg-emerald-400/10 hover:text-emerald-200"
                    >
                      #{tag}
                    </Link>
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
              <div className="relative aspect-video w-full overflow-hidden rounded-[2rem] border border-rule bg-paper-subtle p-2 shadow-xl shadow-black/5">
                <div className="relative h-full w-full overflow-hidden rounded-[1.5rem]">
                  <Image
                    src={post.cover.url}
                    alt={coverAlt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 960px"
                    className="object-cover object-top contrast-105 transition-transform duration-700 ease-out hover:scale-[1.02]"
                  />
                </div>
              </div>
              <figcaption className="flex flex-wrap items-center justify-between gap-2 px-3 font-mono text-[11px] text-ink-muted">
                <span>{coverAlt}</span>
                <span className="rounded-full border border-rule/80 bg-paper-subtle/70 px-3 py-0.5">
                  {post.outletName || "Editorial Archive"}
                </span>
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
              className="space-y-3 rounded-[2rem] border border-rule bg-gradient-to-b from-paper-subtle/70 to-paper-subtle/35 p-6 shadow-2xs sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
                  <FileText className="h-3.5 w-3.5" />
                  Archive Citation
                </span>
                <CitationCopyButton citation={citationText} />
              </div>
              <p className="rounded-2xl border border-rule/70 bg-paper/80 p-4 font-mono text-xs leading-relaxed text-ink-muted">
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
            <div className="grid gap-8 rounded-[2rem] border border-white/12 bg-gradient-to-r from-white/[0.06] via-white/[0.03] to-emerald-400/[0.05] p-7 sm:p-9 lg:grid-cols-12 lg:items-center">
              <div className="space-y-2.5 lg:col-span-8">
                <p className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/25 bg-emerald-400/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-emerald-300">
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

              <div className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end">
                {nextPost.cover?.url && (
                  <div className="relative hidden h-14 w-20 overflow-hidden rounded-2xl border border-white/15 sm:block">
                    <Image
                      src={nextPost.cover.url}
                      alt={nextPost.cover.altText ?? nextPost.title}
                      fill
                      sizes="80px"
                      className="object-cover object-top"
                    />
                  </div>
                )}
                <Link
                  href="/words"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "rounded-full border-white/25 bg-transparent px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-paper transition-colors hover:border-paper hover:bg-paper hover:text-ink",
                  )}
                >
                  Index
                </Link>
                <Link
                  href={`/words/${nextPost.slug}`}
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "rounded-full bg-accent px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-paper transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-hover",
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
