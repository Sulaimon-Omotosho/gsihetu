"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { usePublicWordsQuery, type WordRecord } from "@/hooks/use-words";
import Image from "next/image";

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
      <div className="mb-10 flex flex-col justify-between gap-4 border-b border-rule/70 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
            Words &amp; Essays
          </p>
          <h2 className="mt-2 font-serif text-3xl tracking-tight text-ink md:text-4xl">
            {heading}
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="flex h-64 flex-col justify-between border-t border-rule bg-paper-subtle/50 p-5"
          >
            <div className="h-3 w-32 bg-rule/70" />
            <div className="space-y-2">
              <div className="h-6 w-4/5 bg-rule/70" />
              <div className="h-4 w-full bg-rule/50" />
              <div className="h-4 w-2/3 bg-rule/50" />
            </div>
            <div className="h-3 w-24 bg-rule/60" />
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
      <div className="mb-10 flex flex-col justify-between gap-4 border-b border-rule/70 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
            Words &amp; Essays
          </p>
          <h2 className="mt-2 font-serif text-3xl tracking-tight text-ink md:text-4xl">
            {heading}
          </h2>
        </div>

        <Link
          href="/words"
          className="group inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:text-accent-hover hover:decoration-accent-hover"
        >
          View all essays
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:translate-x-1" />
        </Link>
      </div>

      {/* Strictly 3-Column Row */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {visiblePosts.map((post, index) => {
          const isMostRead = topViews > 0 && post.viewCount === topViews;
          const coverAlt = post.cover?.altText ?? post.title;

          return (
            <article
              key={post.id}
              className="group flex min-w-0 flex-col border-t border-ink pt-5"
            >
              {/* Meta Row */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                <span>{post.category || "Essay"}</span>
                <span aria-hidden="true">·</span>
                <span>{formatEditorialDate(post)}</span>
                {isMostRead && (
                  <span className="ml-auto border border-accent bg-accent px-2 py-0.5 text-[9px] tracking-[0.16em] text-paper">
                    Most Read
                  </span>
                )}
              </div>

              {/* Cover Frame */}
              {post.cover?.url && (
                <Link
                  href={`/words/${post.slug}`}
                  className="relative mt-4 block aspect-16/10 w-full overflow-hidden border border-rule bg-paper-subtle"
                >
                  <Image
                    src={post.cover.url}
                    alt={coverAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                  />
                </Link>
              )}

              {/* Title */}
              <h3 className="mt-4 font-serif text-2xl leading-snug tracking-tight text-ink transition-colors duration-200 group-hover:text-accent">
                <Link href={`/words/${post.slug}`}>{post.title}</Link>
              </h3>

              {/* Excerpt */}
              <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-muted">
                {post.excerpt}
              </p>

              {/* Footer */}
              <div className="mt-auto flex items-center justify-between border-t border-rule/60 pt-4 font-mono text-[10px] uppercase tracking-[0.14em]">
                <span className="text-ink-muted">
                  {String(index + 1).padStart(2, "0")} · {post.readingTimeMin}{" "}
                  min read
                </span>
                <Link
                  href={`/words/${post.slug}`}
                  className="inline-flex items-center gap-1 text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:text-accent-hover"
                >
                  Read essay
                  <ArrowRight className="h-3 w-3 transition-transform duration-300 ease-out group-hover:translate-x-1" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
