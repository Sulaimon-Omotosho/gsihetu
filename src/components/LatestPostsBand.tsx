"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Flame, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { usePublicWordsQuery, type WordRecord } from "@/hooks/use-words";
import { cn } from "@/lib/utils";

interface LatestPostsBandProps {
  heading?: string;
  initialPosts?: WordRecord[];
}

function formatEditorialDate(post: WordRecord): string {
  const raw = post.publishedAt ?? post.createdAt;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function LatestPostsSkeleton({ heading }: { heading: string }) {
  return (
    <section className="border-t border-rule py-16">
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <div className="h-6 w-36 animate-pulse rounded-full border border-rule bg-paper-subtle" />
          <h2 className="font-serif text-3xl tracking-tight text-ink md:text-4xl">
            {heading}
          </h2>
        </div>
        <div className="h-9 w-36 animate-pulse rounded-full border border-rule bg-paper-subtle" />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="flex h-96 flex-col justify-between rounded-[2rem] border border-rule/80 bg-paper-subtle/50 p-6"
          >
            <div className="space-y-4">
              <div className="h-5 w-32 animate-pulse rounded-full bg-rule/70" />
              <div className="aspect-16/10 w-full animate-pulse rounded-2xl bg-rule/60" />
              <div className="h-7 w-4/5 animate-pulse rounded-xl bg-rule/70" />
              <div className="h-4 w-full animate-pulse rounded-full bg-rule/50" />
            </div>
            <div className="h-4 w-28 animate-pulse rounded-full bg-rule/60" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function LatestPostsBand({
  heading = "Latest from the Journal",
  initialPosts,
}: LatestPostsBandProps) {
  const {
    data: posts = [],
    isLoading,
    isError,
  } = usePublicWordsQuery(
    {},
    {
      staleTime: 60_000,
      ...(initialPosts ? { initialData: initialPosts } : {}),
    },
  );

  if (isLoading && posts.length === 0) {
    return <LatestPostsSkeleton heading={heading} />;
  }

  if (isError || posts.length === 0) {
    return null;
  }

  const visiblePosts = posts.slice(0, 3);
  const topViews = Math.max(...visiblePosts.map((p) => p.viewCount ?? 0));

  return (
    <section className="border-t border-rule py-16">
      {/* Header Row */}
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-rule/80 bg-paper-subtle/75 px-3.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-ink-muted">
            <Sparkles className="h-3 w-3 text-accent" />
            <span>Words &amp; Essays</span>
          </div>
          <h2 className="font-serif text-3xl tracking-tight text-ink md:text-4xl">
            {heading}
          </h2>
        </div>

        <Link
          href="/words"
          className="group inline-flex items-center gap-1.5 rounded-full border border-rule bg-paper px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-ink hover:bg-paper-subtle"
        >
          <span>View all essays</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      {/* Strictly 3-Column Rounded Row */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {visiblePosts.map((post, index) => {
          const isMostRead = topViews > 0 && post.viewCount === topViews;
          const coverAlt = post.cover?.altText ?? post.title;
          const dateLabel = formatEditorialDate(post);

          return (
            <article
              key={post.id}
              className="group relative flex min-w-0 flex-col overflow-hidden rounded-[2rem] border border-rule/90 bg-gradient-to-b from-paper-subtle/55 via-paper-subtle/25 to-paper p-6 shadow-2xs transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-accent/65 hover:bg-paper hover:shadow-[0_22px_48px_-18px_rgba(26,26,24,0.22)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-accent/[0.06] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />

              {/* Meta Row */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge
                    variant="outline"
                    className="rounded-full border-accent/30 bg-accent/8 px-3 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-accent"
                  >
                    {post.category || "Essay"}
                  </Badge>
                  {dateLabel && (
                    <span className="rounded-full border border-rule/70 bg-paper/85 px-2.5 py-0.5 font-mono text-[10px] text-ink-muted">
                      {dateLabel}
                    </span>
                  )}
                </div>

                {isMostRead && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-paper shadow-2xs">
                    <Flame className="h-2.5 w-2.5" />
                    Most Read
                  </span>
                )}
              </div>

              {/* Cover Frame */}
              {post.cover?.url && (
                <Link
                  href={`/words/${post.slug}`}
                  className="relative z-10 mt-4 block aspect-16/10 w-full overflow-hidden rounded-2xl border border-rule/80 bg-paper-subtle"
                >
                  <Image
                    src={post.cover.url}
                    alt={coverAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </Link>
              )}

              {/* Title */}
              <h3 className="relative z-10 mt-5 font-serif text-2xl leading-snug tracking-tight text-ink transition-colors duration-200 group-hover:text-accent">
                <Link href={`/words/${post.slug}`}>{post.title}</Link>
              </h3>

              {/* Excerpt */}
              <p className="relative z-10 mt-2.5 line-clamp-3 text-sm leading-relaxed text-ink-muted">
                {post.excerpt}
              </p>

              {/* Footer */}
              <div
                className={cn(
                  "relative z-10 mt-auto flex items-center justify-between gap-2 border-t border-rule/70 pt-4 font-mono text-[10px] uppercase tracking-[0.14em]",
                  post.cover?.url ? "mt-5" : "mt-6",
                )}
              >
                <span className="rounded-full border border-rule/70 bg-paper-subtle/60 px-3 py-1 text-ink-muted">
                  {String(index + 1).padStart(2, "0")} · {post.readingTimeMin}{" "}
                  min
                </span>
                <Link
                  href={`/words/${post.slug}`}
                  className="inline-flex items-center gap-1 rounded-full border border-accent/30 bg-accent/8 px-3.5 py-1 text-accent transition-all duration-200 hover:border-accent hover:bg-accent hover:text-paper"
                >
                  <BookOpen className="h-3 w-3" />
                  <span>Read essay</span>
                  <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
