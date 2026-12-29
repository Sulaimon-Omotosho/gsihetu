"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BookMarked, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { usePublicBooksQuery, type BookRecord } from "@/hooks/use-books";

interface BookLibrarySectionProps {
  heading?: string;
  eyebrow?: string;
  limit?: number;
  initialBooks?: BookRecord[];
}

function formatYear(iso: string | null): string {
  if (!iso) return "Archive";
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? "Archive"
    : String(date.getUTCFullYear());
}

export default function BookLibrarySection({
  heading = "Library",
  eyebrow = "Publications & Monographs",
  limit = 3,
  initialBooks,
}: BookLibrarySectionProps) {
  const {
    data: books = [],
    isLoading,
    isError,
  } = usePublicBooksQuery(
    {},
    initialBooks ? { initialData: initialBooks } : undefined,
  );

  const visibleBooks = books.slice(0, limit);

  return (
    <section className="border-t border-rule/80 py-16">
      {/* Header Row */}
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-rule/80 bg-paper-subtle/75 px-3.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-ink-muted">
            <Sparkles className="h-3 w-3 text-accent" />
            <span>{eyebrow}</span>
          </div>
          <h2 className="font-serif text-3xl tracking-tight text-ink md:text-4xl">
            {heading}
          </h2>
        </div>

        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/books" />}
          className="h-10 rounded-full border-rule bg-paper px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-ink hover:bg-paper-subtle"
        >
          <span>Visit book library</span>
          <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
        </Button>
      </div>

      {/* Rounded 3D Perspective Shelf */}
      <div className="relative overflow-hidden rounded-[2rem] border border-rule/90 bg-gradient-to-b from-paper-subtle/65 via-paper-subtle/35 to-paper px-6 pt-12 pb-8 shadow-[0_24px_60px_-30px_rgba(26,26,24,0.2)] md:px-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[38rem] -translate-x-1/2 rounded-full bg-accent/[0.06] blur-3xl"
        />

        {isLoading && visibleBooks.length === 0 ? (
          <div className="relative z-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: limit }).map((_, idx) => (
              <div
                key={idx}
                className="mx-auto aspect-3/4 w-full max-w-57.5 animate-pulse rounded-2xl border border-rule/70 bg-paper/80"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="relative z-10 flex flex-col items-center justify-center rounded-3xl border border-rule/80 bg-paper/90 px-6 py-14 text-center">
            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-rule bg-paper-subtle text-ink-muted/70">
              <BookMarked className="h-5 w-5" />
            </span>
            <p className="font-serif text-2xl text-ink">
              Unable to load publications
            </p>
            <p className="mt-1.5 text-xs text-ink-muted">
              Open the full library to browse archived volumes.
            </p>
          </div>
        ) : visibleBooks.length === 0 ? (
          <div className="relative z-10 flex flex-col items-center justify-center rounded-3xl border border-rule/80 bg-paper/90 px-6 py-14 text-center">
            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-rule bg-paper-subtle text-ink-muted/70">
              <BookMarked className="h-5 w-5" />
            </span>
            <p className="font-serif text-2xl text-ink">
              No published volumes yet
            </p>
            <p className="mt-1.5 text-xs text-ink-muted">
              Published monographs will appear on the shelf automatically.
            </p>
          </div>
        ) : (
          <div className="relative z-10 grid gap-10 perspective-[1400px] sm:grid-cols-2 lg:grid-cols-3">
            {visibleBooks.map((book, idx) => {
              const year = formatYear(book.publishedDate);
              const coverSrc = book.cover?.url ?? null;
              const coverAlt = book.cover?.altText ?? book.title;

              return (
                <Link
                  key={book.id}
                  href={`/books/${encodeURIComponent(book.slug)}`}
                  className="group flex flex-col items-center text-center focus:outline-none"
                >
                  {/* 3D Book Volume */}
                  <div className="relative aspect-3/4 w-full max-w-57.5 transition-transform duration-500 ease-out transform-3d transform-[rotateY(-14deg)_rotateX(3deg)] group-hover:-translate-y-2.5 group-hover:transform-[rotateY(-4deg)_rotateX(1deg)] group-focus-visible:transform-[rotateY(-4deg)_rotateX(1deg)]">
                    {/* Page-edge thickness on the right */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1.5 -right-2.5 bottom-1.5 w-2.5 rounded-r-xs border-y border-r border-rule bg-[#ece8de] shadow-inner"
                    />

                    {/* Spine highlight on the left */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 z-20 w-3 bg-linear-to-r from-black/50 via-white/20 to-transparent"
                    />

                    <Card className="relative h-full w-full overflow-hidden rounded-2xl border-rule bg-ink p-0 shadow-[14px_18px_30px_rgba(26,26,24,0.22)] transition-all duration-500 group-hover:border-accent/50 group-hover:shadow-[20px_26px_40px_rgba(26,26,24,0.28)]">
                      {coverSrc ? (
                        <Image
                          src={coverSrc}
                          alt={coverAlt}
                          fill
                          sizes="(max-width: 768px) 70vw, 240px"
                          className="object-cover opacity-85 transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-paper-subtle/15">
                          <BookMarked className="h-9 w-9 text-white/40" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/35 to-black/20" />
                      <div className="relative z-10 flex h-full flex-col justify-between p-5 text-left text-white">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex rounded-full border border-white/20 bg-black/45 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white/85 backdrop-blur-xs">
                            {year}
                          </span>
                          <span className="inline-flex rounded-full border border-white/15 bg-black/45 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-emerald-200 backdrop-blur-xs">
                            VOL. {String(idx + 1).padStart(2, "0")}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <h3 className="font-serif text-2xl leading-tight transition-colors duration-200 group-hover:text-emerald-200">
                            {book.title}
                          </h3>
                          {book.subtitle && (
                            <p className="line-clamp-2 text-xs text-white/75">
                              {book.subtitle}
                            </p>
                          )}
                        </div>
                      </div>
                    </Card>
                  </div>

                  {/* Shelf ledge shadow */}
                  <div
                    aria-hidden="true"
                    className="mt-4 h-2.5 w-full max-w-60 rounded-full bg-linear-to-b from-ink/20 to-transparent blur-[1.5px]"
                  />

                  {/* Subtle Rounded Caption Pill below each volume */}
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-rule/70 bg-paper/90 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted transition-all duration-200 group-hover:border-accent/45 group-hover:bg-accent/8 group-hover:text-accent">
                    <span className="max-w-40 truncate">
                      {book.publisher || book.imprint || "Archive Edition"}
                    </span>
                    <ArrowUpRight className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Physical shelf rail */}
        <div
          aria-hidden="true"
          className="relative z-10 mt-5 h-3.5 w-full rounded-full border border-rule/80 bg-gradient-to-b from-paper to-paper-subtle shadow-[0_10px_22px_rgba(26,26,24,0.1)]"
        />
      </div>
    </section>
  );
}
