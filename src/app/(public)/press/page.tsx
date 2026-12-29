"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, RefreshCw, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import PressArchiveClient from "@/components/PressArchiveClient";
import { usePublicPressQuery } from "@/hooks/use-press";
import { mapPressToArchive } from "@/lib/press-archive";
import { cn } from "@/lib/utils";

export default function PressPage() {
  const {
    data: items = [],
    isLoading,
    isError,
    refetch,
  } = usePublicPressQuery();

  const { articles, videos } = useMemo(() => mapPressToArchive(items), [items]);

  return (
    <div className="w-full overflow-x-clip bg-paper text-ink">
      {/* Rounded Dark Editorial Header */}
      <section className="relative w-full overflow-hidden border-b border-white/15 bg-[#090d0b] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-emerald-400/12 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-6 py-14 md:py-20">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white/80 backdrop-blur-xs transition-all duration-300 hover:-translate-x-0.5 hover:border-white/40 hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to archive home</span>
            </Link>

            <Badge
              variant="outline"
              className="inline-flex items-center gap-1.5 rounded-full border-emerald-300/35 bg-emerald-400/12 px-3.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-emerald-200 backdrop-blur-xs"
            >
              <Sparkles className="h-3 w-3" />
              Press &amp; Media Dossier · Live DB
            </Badge>
          </div>

          <div className="grid gap-8 rounded-[2rem] border border-white/12 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6 shadow-2xl shadow-black/30 backdrop-blur-md sm:p-10 lg:grid-cols-12 lg:items-end">
            <div className="space-y-4 lg:col-span-8">
              <h1 className="font-serif text-5xl leading-[0.98] tracking-tight text-white sm:text-6xl md:text-7xl">
                Articles, interviews{" "}
                <span className="italic text-emerald-300">&amp; press</span>
              </h1>
              <p className="max-w-2xl font-serif text-xl leading-relaxed text-white/80 sm:text-2xl">
                A curated index of published features, commentary, and recorded
                briefings on Dr. Godswill Ihetu and{" "}
                <span className="italic text-white">Quest for Green</span>.
              </p>
            </div>

            <div className="rounded-2xl border border-white/12 bg-black/35 p-5 backdrop-blur-xs lg:col-span-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-emerald-300/90">
                Archive Index
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                {isLoading
                  ? "Syncing published dispatches and broadcasts..."
                  : `${articles.length} articles and ${videos.length} recorded briefings synced from PostgreSQL.`}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Press Grid */}
      <main className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        {isError ? (
          <div className="flex flex-col items-start justify-between gap-4 rounded-[2rem] border border-red-300/80 bg-red-50/75 p-6 text-sm text-red-900 sm:flex-row sm:items-center">
            <div>
              <p className="font-medium">Unable to load press archive</p>
              <p className="text-xs text-red-800/80">
                Check your connection or retry syncing with the database.
              </p>
            </div>
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-ink px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-paper transition-colors hover:bg-accent"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : isLoading ? (
          <div className="grid gap-7 md:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-88 animate-pulse rounded-[2rem] border border-rule/80 bg-paper-subtle/60"
              />
            ))}
          </div>
        ) : (
          <PressArchiveClient articles={articles} videos={videos} />
        )}
      </main>

      {/* Bottom Routing Band */}
      <section className="w-full border-t border-rule bg-paper-subtle/50 py-14">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-[2rem] border border-rule/90 bg-gradient-to-r from-paper via-paper to-paper-subtle/60 p-7 shadow-sm sm:p-9">
            <div className="space-y-1.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                Continue exploring
              </p>
              <h2 className="font-serif text-2xl text-ink sm:text-3xl">
                Read the story or browse the book library
              </h2>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/story"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "rounded-full border-rule bg-paper px-6 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-paper",
                )}
              >
                Story dossier
              </Link>
              <Link
                href="/books"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "rounded-full bg-accent px-6 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-paper shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-hover",
                )}
              >
                <BookOpen className="mr-2 h-3.5 w-3.5" />
                Book library
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
