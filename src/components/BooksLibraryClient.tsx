"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, BookOpen, Check, Copy, FileText, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import RevealOnScroll from "@/components/RevealOnScroll";
import { cn } from "@/lib/utils";

export type PublicationCategory = "Flagship Book" | "Monographs" | "Briefings";

export interface BookPublication {
  id: string;
  title: string;
  subtitle: string;
  category: PublicationCategory;
  year: string;
  format: string;
  pages: string;
  coverSrc: string;
  summary: string;
  citation: string;
  sourceUrl?: string;
  topics: string[];
}

type FilterKey = "All" | PublicationCategory;

const filterTabs: FilterKey[] = [
  "All",
  "Flagship Book",
  "Monographs",
  "Briefings",
];

export default function BooksLibraryClient({
  publications,
}: {
  publications: BookPublication[];
}) {
  const [filter, setFilter] = useState<FilterKey>("All");
  const [selectedBook, setSelectedBook] = useState<BookPublication | null>(
    null,
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visiblePublications =
    filter === "All"
      ? publications
      : publications.filter((item) => item.category === filter);

  async function handleCopyCitation(book: BookPublication) {
    try {
      await navigator.clipboard.writeText(book.citation);
      setCopiedId(book.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard API unavailable in non-HTTPS contexts
    }
  }

  return (
    <div className="space-y-14">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-5">
        <div className="flex flex-wrap gap-2">
          {filterTabs.map((tab) => {
            const active = filter === tab;
            const count =
              tab === "All"
                ? publications.length
                : publications.filter((p) => p.category === tab).length;

            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={cn(
                  "inline-flex items-center gap-2 border px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors",
                  active
                    ? "border-accent bg-accent text-paper"
                    : "border-rule bg-paper-subtle/40 text-ink hover:border-accent hover:text-accent",
                )}
              >
                <span>{tab}</span>
                <span
                  className={cn(
                    "font-mono text-[10px]",
                    active ? "text-paper/80" : "text-ink-muted",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">
          Showing {visiblePublications.length}{" "}
          {visiblePublications.length === 1 ? "record" : "records"}
        </p>
      </div>

      {/* Publications Grid */}
      <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
        {visiblePublications.map((book, idx) => (
          <RevealOnScroll key={book.id}>
            <Card className="group flex h-full flex-col justify-between gap-0 overflow-hidden rounded-none border-rule bg-paper p-0 shadow-none transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-[1.02] hover:border-accent hover:shadow-[0_18px_38px_-12px_rgba(26,26,24,0.18)]">
              <div>
                {/* 3D Book Shelf Stage */}
                <div className="relative flex items-center justify-center border-b border-rule bg-paper-subtle/60 px-6 py-10 perspective-distant">
                  <div className="relative aspect-3/4 w-42.5 transition-transform duration-500 ease-out transform-3d transform-[rotateY(-14deg)_rotateX(2deg)] group-hover:-translate-y-1.5 group-hover:transform-[rotateY(-4deg)_rotateX(0deg)]">
                    {/* Page-edge thickness */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1 -right-2.25 bottom-1 w-2.25 border-y border-r border-rule bg-[#ece8de] shadow-inner"
                    />
                    {/* Spine crease highlight */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 z-20 w-2.5 bg-linear-to-r from-black/45 via-white/15 to-transparent"
                    />
                    <div className="relative h-full w-full overflow-hidden border border-rule bg-ink shadow-[12px_16px_26px_rgba(26,26,24,0.2)]">
                      <Image
                        src={book.coverSrc}
                        alt={book.title}
                        fill
                        sizes="180px"
                        className="object-cover opacity-85 transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/35 to-black/20" />
                      <div className="relative z-10 flex h-full flex-col justify-between p-4 text-left text-white">
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/70">
                          {book.year}
                        </span>
                        <div className="space-y-1">
                          <p className="font-serif text-lg leading-tight">
                            {book.title}
                          </p>
                          <p className="line-clamp-2 text-[10px] text-white/70">
                            {book.subtitle}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Metadata & Copy */}
                <CardHeader className="space-y-2.5 p-6 pb-2">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-medium uppercase tracking-[0.18em]">
                    <span className="text-accent">{book.category}</span>
                    <span className="font-mono text-ink-muted">
                      {book.year} · {book.pages}
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl leading-snug text-ink transition-colors group-hover:text-accent">
                    {book.title}
                  </h3>
                  <p className="text-xs italic text-ink-muted">
                    {book.subtitle}
                  </p>
                </CardHeader>

                <CardContent className="space-y-4 px-6 pt-2 pb-5">
                  <p className="line-clamp-3 text-sm leading-relaxed text-ink-muted">
                    {book.summary}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {book.topics.map((topic) => (
                      <Badge
                        key={topic}
                        variant="outline"
                        className="rounded-none border-rule bg-paper-subtle/50 px-2 py-0.5 text-[10px] font-normal uppercase tracking-[0.12em] text-ink-muted"
                      >
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </div>

              <CardFooter className="flex items-center justify-between gap-2 border-t border-rule/80 px-6 py-4 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedBook(book)}
                  className="inline-flex items-center gap-1.5 font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:text-accent"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Inspect &amp; Cite</span>
                </button>
                <span className="font-mono text-[10px] text-ink-muted">
                  VOL. {String(idx + 1).padStart(2, "0")}
                </span>
              </CardFooter>
            </Card>
          </RevealOnScroll>
        ))}
      </div>

      {/* Inspection & Citation Modal */}
      {selectedBook && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="book-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setSelectedBook(null)}
        >
          <div
            className="relative w-full max-w-2xl border border-rule bg-paper text-ink shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-rule bg-black px-6 py-5 text-white">
              <div className="space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-300">
                  {selectedBook.category} · {selectedBook.year} ·{" "}
                  {selectedBook.format}
                </p>
                <h2
                  id="book-modal-title"
                  className="font-serif text-2xl sm:text-3xl"
                >
                  {selectedBook.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBook(null)}
                aria-label="Close modal"
                className="border border-white/20 p-1.5 text-white/75 transition-colors hover:border-white hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-6 p-6">
              <p className="text-sm leading-relaxed text-ink/90">
                {selectedBook.summary}
              </p>

              {/* Source Citation Box */}
              <div className="space-y-2 border border-rule bg-paper-subtle/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
                    <FileText className="h-3.5 w-3.5" />
                    Archive Citation
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCitation(selectedBook)}
                    className="inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-[0.16em] text-ink transition-colors hover:text-accent"
                  >
                    {copiedId === selectedBook.id ? (
                      <>
                        <Check className="h-3 w-3 text-accent" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <p className="font-mono text-xs leading-relaxed text-ink-muted">
                  {selectedBook.citation}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedBook(null)}
                  className="rounded-none border-ink px-5 text-xs uppercase tracking-[0.14em] text-ink hover:border-accent hover:bg-accent hover:text-paper"
                >
                  Close
                </Button>

                {selectedBook.sourceUrl && (
                  <Button
                    // asChild
                    className="rounded-none bg-accent px-5 text-xs font-medium uppercase tracking-[0.14em] text-paper hover:bg-accent-hover"
                  >
                    <Link
                      href={selectedBook.sourceUrl}
                      target={
                        selectedBook.sourceUrl.startsWith("http")
                          ? "_blank"
                          : undefined
                      }
                      rel={
                        selectedBook.sourceUrl.startsWith("http")
                          ? "noopener noreferrer"
                          : undefined
                      }
                    >
                      Request or view record
                      <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
