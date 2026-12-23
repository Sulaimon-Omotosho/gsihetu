"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, FileText, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import RevealOnScroll from "@/components/RevealOnScroll";
import { cn } from "@/lib/utils";

export interface PressArticle {
  id: string;
  imageSrc: string;
  source: string;
  date: string;
  topic: string;
  summary: string;
  href: string;
}

export interface PressVideo {
  id: string;
  thumbnailSrc: string;
  source: string;
  date: string;
  duration: string;
  topic: string;
  summary: string;
  href: string;
}

type FilterKey = "all" | "articles" | "videos";

export default function PressArchiveClient({
  articles,
  videos,
}: {
  articles: PressArticle[];
  videos: PressVideo[];
}) {
  const [filter, setFilter] = useState<FilterKey>("all");

  const tabs: { key: FilterKey; label: string; count: number }[] = [
    {
      key: "all",
      label: "All Records",
      count: articles.length + videos.length,
    },
    { key: "articles", label: "Articles", count: articles.length },
    { key: "videos", label: "Videos", count: videos.length },
  ];

  const showArticles = filter === "all" || filter === "articles";
  const showVideos = filter === "all" || filter === "videos";

  return (
    <div className="space-y-16">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-5">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={cn(
                  "inline-flex items-center gap-2 border px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors",
                  active
                    ? "border-accent bg-accent text-paper"
                    : "border-rule bg-paper-subtle/40 text-ink hover:border-accent hover:text-accent",
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "font-mono text-[10px]",
                    active ? "text-paper/80" : "text-ink-muted",
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">
          Showing{" "}
          {filter === "all"
            ? `${articles.length + videos.length} entries`
            : filter === "articles"
              ? `${articles.length} articles`
              : `${videos.length} videos`}
        </p>
      </div>

      {/* TIER 1: Articles & Features */}
      {showArticles && (
        <section className="space-y-8">
          <div className="flex items-center justify-between border-b border-rule pb-3">
            <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-ink">
              <FileText className="h-3.5 w-3.5 text-accent" />
              Articles &amp; Print Features
            </span>
            <span className="font-mono text-xs text-ink-muted">
              01 — {String(articles.length).padStart(2, "0")}
            </span>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, index) => (
              <RevealOnScroll key={article.id}>
                <Link
                  href={article.href}
                  target={
                    article.href.startsWith("http") ? "_blank" : undefined
                  }
                  rel={
                    article.href.startsWith("http")
                      ? "noopener noreferrer"
                      : undefined
                  }
                  className="group block h-full"
                >
                  <Card className="flex h-full flex-col justify-between gap-0 overflow-hidden rounded-none border-rule bg-paper p-0 shadow-none transition-all duration-300 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.02] group-hover:border-accent group-hover:shadow-[0_18px_38px_-12px_rgba(26,26,24,0.18)]">
                    <div>
                      <div className="relative aspect-16/10 w-full overflow-hidden border-b border-rule bg-paper-subtle">
                        <Image
                          src={article.imageSrc}
                          alt={article.topic}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover object-top grayscale transition-all duration-500 ease-out group-hover:scale-105 group-hover:grayscale-0"
                        />
                      </div>

                      <CardHeader className="space-y-3 p-6 pb-2">
                        {/* Source & Date */}
                        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.16em]">
                          <span className="font-semibold text-accent">
                            {article.source}
                          </span>
                          <span className="font-mono text-ink-muted">
                            {article.date}
                          </span>
                        </div>

                        {/* Topic */}
                        <h3 className="font-serif text-2xl leading-snug text-ink transition-colors duration-200 group-hover:text-accent">
                          {article.topic}
                        </h3>
                      </CardHeader>

                      <CardContent className="px-6 pt-1 pb-5">
                        {/* Summary */}
                        <p className="text-sm leading-relaxed text-ink-muted">
                          {article.summary}
                        </p>
                      </CardContent>
                    </div>

                    <CardFooter className="flex items-center justify-between border-t border-rule/80 px-6 py-4 text-xs text-ink-muted transition-colors duration-200 group-hover:text-ink">
                      <span className="font-mono">
                        DOC {String(index + 1).padStart(2, "0")} · Read article
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
                    </CardFooter>
                  </Card>
                </Link>
              </RevealOnScroll>
            ))}
          </div>
        </section>
      )}

      {/* TIER 2: Video Interviews & Briefings */}
      {showVideos && (
        <section className="space-y-8">
          <div className="flex items-center justify-between border-b border-rule pb-3">
            <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-ink">
              <Play className="h-3.5 w-3.5 text-accent" />
              Video Interviews &amp; Briefings
            </span>
            <span className="font-mono text-xs text-ink-muted">
              01 — {String(videos.length).padStart(2, "0")}
            </span>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            {videos.map((video) => (
              <RevealOnScroll key={video.id}>
                <Link
                  href={video.href}
                  target={video.href.startsWith("http") ? "_blank" : undefined}
                  rel={
                    video.href.startsWith("http")
                      ? "noopener noreferrer"
                      : undefined
                  }
                  className="group block h-full"
                >
                  <Card className="flex h-full flex-col justify-between gap-0 overflow-hidden rounded-none border-rule bg-ink p-0 text-white shadow-none transition-all duration-300 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.02] group-hover:border-accent group-hover:shadow-[0_18px_38px_-12px_rgba(26,26,24,0.28)]">
                    <div>
                      <div className="relative aspect-video w-full overflow-hidden bg-black">
                        <Image
                          src={video.thumbnailSrc}
                          alt={video.topic}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover object-top opacity-75 grayscale transition-all duration-500 ease-out group-hover:scale-105 group-hover:opacity-95 group-hover:grayscale-0"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/30 to-black/15" />

                        <div className="relative z-10 flex items-center justify-between p-4">
                          <Badge className="rounded-none border border-white/25 bg-black/60 text-[10px] font-medium uppercase tracking-[0.16em] text-white hover:bg-black/70">
                            {video.source}
                          </Badge>
                          <span className="bg-black/70 px-2 py-0.5 font-mono text-[11px] text-white/85">
                            {video.duration}
                          </span>
                        </div>

                        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/50 bg-black/55 text-white backdrop-blur-xs transition-transform duration-300 ease-out group-hover:scale-110 group-hover:border-white">
                            <Play className="ml-0.5 h-4 w-4 fill-current" />
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2.5 p-6 pb-4">
                        {/* Source & Date */}
                        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.16em] text-white/60">
                          <span className="text-emerald-300">
                            {video.source}
                          </span>
                          <span className="font-mono">{video.date}</span>
                        </div>

                        {/* Topic */}
                        <h3 className="font-serif text-2xl leading-snug text-white transition-colors group-hover:text-paper-subtle">
                          {video.topic}
                        </h3>

                        {/* Summary */}
                        <p className="text-sm leading-relaxed text-white/75">
                          {video.summary}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/15 px-6 py-4 text-xs text-white/70 transition-colors group-hover:text-white">
                      <span className="uppercase tracking-[0.14em]">
                        Watch interview
                      </span>
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-300" />
                    </div>
                  </Card>
                </Link>
              </RevealOnScroll>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
