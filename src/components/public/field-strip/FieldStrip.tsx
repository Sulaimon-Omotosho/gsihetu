"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowUpRight, Newspaper, Play, Sparkles } from "lucide-react";
import { usePublicPressQuery } from "@/hooks/use-press";
import {
  formatDuration,
  formatPressDate,
  resolveVideoThumbnail,
} from "@/lib/press-archive";
import {
  FieldStripArticleCard,
  type FieldStripArticle,
} from "./FieldStripArticleCard";
import {
  FieldStripVideoCard,
  type FieldStripVideo,
} from "./FieldStripVideoCard";

interface FieldStripProps {
  eyebrow?: string;
  headline?: string;
  ctaLabel?: string;
  ctaHref?: string;
  articles?: FieldStripArticle[];
  videos?: FieldStripVideo[];
  useLiveDb?: boolean;
}

function isVideoPressItem(item: {
  type?: string | null;
  url?: string | null;
  durationSec?: number | null;
}): boolean {
  const normalizedType = String(item.type ?? "")
    .trim()
    .toUpperCase();
  if (
    normalizedType === "VIDEO" ||
    normalizedType === "INTERVIEW_VIDEO" ||
    normalizedType === "BROADCAST"
  ) {
    return true;
  }

  if (typeof item.durationSec === "number" && item.durationSec > 0) {
    return true;
  }

  const href = (item.url ?? "").toLowerCase();
  return (
    href.includes("youtube.com/") ||
    href.includes("youtu.be/") ||
    href.includes("vimeo.com/") ||
    href.endsWith(".mp4") ||
    href.endsWith(".webm")
  );
}

export function FieldStrip({
  eyebrow = "In the press",
  headline = "Articles, interviews, and dispatches",
  ctaLabel = "Full media archive",
  ctaHref = "/press",
  articles,
  videos,
  useLiveDb = true,
}: FieldStripProps) {
  const { data: dbItems = [], isLoading } = usePublicPressQuery(
    {},
    { enabled: useLiveDb },
  );

  const { resolvedArticles, resolvedVideos } = useMemo(() => {
    if (!useLiveDb || dbItems.length === 0) {
      return {
        resolvedArticles: articles ?? [],
        resolvedVideos: videos ?? [],
      };
    }

    const dbArticles: FieldStripArticle[] = [];
    const dbVideos: FieldStripVideo[] = [];

    dbItems.forEach((item, index) => {
      if (isVideoPressItem(item)) {
        dbVideos.push({
          id: item.id,
          title: item.title,
          outlet: item.outlet,
          date: formatPressDate(item.publishedDate),
          duration: formatDuration(item.durationSec),
          href: item.url,
          thumbnailSrc: resolveVideoThumbnail(item, index),
        });
      } else {
        dbArticles.push({
          id: item.id,
          title: item.title,
          publication: item.outlet,
          date: formatPressDate(item.publishedDate),
          excerpt:
            item.summary?.trim() || `Dispatch published in ${item.outlet}.`,
          href: item.url,
          imageSrc: item.thumbnail?.url || item.thumbnailUrl || null,
        });
      }
    });

    return {
      resolvedArticles: dbArticles,
      resolvedVideos: dbVideos,
    };
  }, [useLiveDb, dbItems, articles, videos]);

  const visibleArticles = resolvedArticles.slice(0, 3);
  const visibleVideos = resolvedVideos.slice(0, 2);

  return (
    <section className="border-t border-rule/80 py-16">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-rule/80 bg-paper-subtle/75 px-3.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-ink-muted">
            <Sparkles className="h-3 w-3 text-accent" />
            <span>{eyebrow}</span>
          </div>
          <h2 className="font-serif text-3xl tracking-tight text-ink md:text-4xl">
            {headline}
          </h2>
        </div>

        <Link
          href={ctaHref}
          className="group inline-flex items-center gap-1.5 rounded-full border border-rule bg-paper px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-ink hover:bg-paper-subtle"
        >
          <span>{ctaLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      <div className="space-y-10">
        {isLoading && visibleArticles.length === 0 ? (
          <div className="grid gap-6 md:grid-cols-3">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-88 animate-pulse rounded-[2rem] border border-rule/80 bg-paper-subtle/60"
              />
            ))}
          </div>
        ) : visibleArticles.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-3">
            {visibleArticles.map((article, index) => (
              <FieldStripArticleCard
                key={article.id}
                article={article}
                index={index}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-[2rem] border border-rule/80 bg-paper-subtle/45 px-6 py-12 text-center">
            <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-rule bg-paper text-ink-muted/70">
              <Newspaper className="h-5 w-5" />
            </span>
            <p className="font-serif text-xl text-ink">
              No press dispatches listed yet
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Verified articles and commentary will appear here automatically.
            </p>
          </div>
        )}

        {visibleVideos.length > 0 && (
          <div className="rounded-[2rem] border border-rule/90 bg-linear-to-b from-paper-subtle/65 via-paper-subtle/30 to-paper p-6 shadow-[0_20px_50px_-28px_rgba(26,26,24,0.2)] sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-rule/75 pb-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
                <Play className="h-3 w-3 fill-current" />
                Recorded Interviews &amp; Briefings
              </span>
              <span className="rounded-full border border-rule/80 bg-paper px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                Video Links · {visibleVideos.length}
              </span>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {visibleVideos.map((video) => (
                <FieldStripVideoCard key={video.id} video={video} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
