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
      {/* Sticky Pill Filter Bar */}
      <div className="sticky top-20 z-20 flex flex-wrap items-center justify-between gap-4 rounded-[1.75rem] border border-rule/90 bg-paper/90 p-3.5 shadow-lg shadow-black/[0.04] backdrop-blur-xl sm:px-5">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-all duration-200",
                  active
                    ? "border-accent bg-accent text-paper shadow-xs"
                    : "border-rule bg-paper-subtle/50 text-ink hover:border-accent/50 hover:bg-paper hover:text-accent",
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 font-mono text-[10px]",
                    active
                      ? "bg-white/15 text-paper"
                      : "bg-paper text-ink-muted",
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <p className="px-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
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
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule/80 pb-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/8 px-3.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-accent">
              <FileText className="h-3.5 w-3.5" />
              Articles &amp; Print Features
            </span>
            <span className="rounded-full border border-rule/80 bg-paper-subtle/60 px-3 py-1 font-mono text-[10px] text-ink-muted">
              01 — {String(articles.length).padStart(2, "0")}
            </span>
          </div>

          {articles.length === 0 ? (
            <div className="rounded-[2rem] border border-rule/80 bg-paper-subtle/45 px-6 py-12 text-center">
              <p className="font-serif text-2xl text-ink">
                No published articles yet
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Verified print features and dispatches will appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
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
                    className="group block h-full focus:outline-none"
                  >
                    <Card className="relative flex h-full flex-col justify-between gap-0 overflow-hidden rounded-[2rem] border-rule/90 bg-gradient-to-b from-paper-subtle/55 via-paper-subtle/25 to-paper p-0 shadow-2xs transition-all duration-300 ease-out group-hover:-translate-y-1.5 group-hover:border-accent/65 group-hover:bg-paper group-hover:shadow-[0_22px_48px_-18px_rgba(26,26,24,0.22)]">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-accent/[0.06] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      />

                      <div>
                        <div className="relative aspect-16/10 w-full overflow-hidden border-b border-rule/70 bg-paper-subtle">
                          <Image
                            src={article.imageSrc}
                            alt={article.topic}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className="object-cover object-top grayscale transition-all duration-500 ease-out group-hover:scale-105 group-hover:grayscale-0"
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                        </div>

                        <CardHeader className="relative z-10 space-y-3 p-6 pb-2">
                          <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
                            <span className="truncate rounded-full border border-accent/25 bg-accent/8 px-3 py-0.5 font-semibold text-accent">
                              {article.source}
                            </span>
                            <span className="shrink-0 text-ink-muted">
                              {article.date}
                            </span>
                          </div>

                          <h3 className="font-serif text-2xl leading-snug text-ink transition-colors duration-200 group-hover:text-accent">
                            {article.topic}
                          </h3>
                        </CardHeader>

                        <CardContent className="relative z-10 px-6 pt-1 pb-5">
                          <p className="text-sm leading-relaxed text-ink-muted">
                            {article.summary}
                          </p>
                        </CardContent>
                      </div>

                      <CardFooter className="relative z-10 flex items-center justify-between border-t border-rule/70 bg-paper-subtle/40 px-6 py-4 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted transition-colors duration-200 group-hover:bg-paper-subtle/80 group-hover:text-ink">
                        <span className="rounded-full border border-rule/70 bg-paper/85 px-3 py-0.5">
                          DOC {String(index + 1).padStart(2, "0")} · Read
                        </span>
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-rule/80 bg-paper text-ink transition-all duration-200 group-hover:border-accent group-hover:bg-accent group-hover:text-paper">
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </CardFooter>
                    </Card>
                  </Link>
                </RevealOnScroll>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TIER 2: Video Interviews & Briefings */}
      {showVideos && (
        <section className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule/80 pb-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/8 px-3.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-accent">
              <Play className="h-3.5 w-3.5 fill-current" />
              Video Interviews &amp; Briefings
            </span>
            <span className="rounded-full border border-rule/80 bg-paper-subtle/60 px-3 py-1 font-mono text-[10px] text-ink-muted">
              01 — {String(videos.length).padStart(2, "0")}
            </span>
          </div>

          {videos.length === 0 ? (
            <div className="rounded-[2rem] border border-rule/80 bg-paper-subtle/45 px-6 py-12 text-center">
              <p className="font-serif text-2xl text-ink">
                No recorded briefings yet
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Broadcast interviews and panel recordings will appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-7 md:grid-cols-2">
              {videos.map((video) => (
                <RevealOnScroll key={video.id}>
                  <Link
                    href={video.href}
                    target={
                      video.href.startsWith("http") ? "_blank" : undefined
                    }
                    rel={
                      video.href.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="group block h-full focus:outline-none"
                  >
                    <Card className="relative flex h-full flex-col justify-between gap-0 overflow-hidden rounded-[2rem] border-emerald-300/20 bg-gradient-to-b from-[#152920] to-[#090d0b] p-0 text-white shadow-[0_20px_50px_-24px_rgba(9,13,11,0.65)] transition-all duration-300 ease-out group-hover:-translate-y-1.5 group-hover:border-emerald-300/60 group-hover:shadow-[0_26px_56px_-18px_rgba(9,13,11,0.75)]">
                      <div>
                        <div className="relative aspect-video w-full overflow-hidden bg-black">
                          <Image
                            src={video.thumbnailSrc}
                            alt={video.topic}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className="object-cover object-top opacity-75 grayscale transition-all duration-500 ease-out group-hover:scale-105 group-hover:opacity-95 group-hover:grayscale-0"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#090d0b] via-black/35 to-black/20" />

                          <div className="relative z-10 flex items-center justify-between gap-2 p-4">
                            <Badge className="rounded-full border border-emerald-300/30 bg-black/65 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-emerald-200 backdrop-blur-sm hover:bg-black/80">
                              {video.source}
                            </Badge>
                            <span className="rounded-full border border-white/15 bg-black/70 px-3 py-0.5 font-mono text-[10px] text-white/90 backdrop-blur-sm">
                              {video.duration}
                            </span>
                          </div>

                          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-300/45 bg-black/65 text-white shadow-lg backdrop-blur-md transition-all duration-300 ease-out group-hover:scale-110 group-hover:border-emerald-300 group-hover:bg-emerald-400 group-hover:text-[#091812]">
                              <Play className="ml-0.5 h-4 w-4 fill-current" />
                            </span>
                          </div>
                        </div>

                        <div className="space-y-2.5 p-6 pb-4">
                          <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/65">
                            <span className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-2.5 py-0.5 text-emerald-300">
                              {video.source}
                            </span>
                            <span>{video.date}</span>
                          </div>

                          <h3 className="font-serif text-2xl leading-snug text-white transition-colors group-hover:text-emerald-200">
                            {video.topic}
                          </h3>

                          <p className="text-sm leading-relaxed text-white/75">
                            {video.summary}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-white/12 bg-black/25 px-6 py-4 font-mono text-[10px] uppercase tracking-[0.16em] text-white/75 transition-colors group-hover:text-white">
                        <span>Watch interview</span>
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-emerald-300/60 group-hover:bg-emerald-400 group-hover:text-[#091812]">
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </Card>
                  </Link>
                </RevealOnScroll>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
