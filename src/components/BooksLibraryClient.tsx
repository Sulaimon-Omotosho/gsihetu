"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  BookMarked,
  BookOpen,
  Check,
  Copy,
  FileText,
  Search,
  Star,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import RevealOnScroll from "@/components/RevealOnScroll";
import { usePublicBooksQuery, type BookRecord } from "@/hooks/use-books";
import { cn } from "@/lib/utils";

interface BooksLibraryClientProps {
  initialBooks?: BookRecord[];
}

function formatYear(iso: string | null): string {
  if (!iso) return "Archive";
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? "Archive"
    : String(date.getUTCFullYear());
}

function buildCitation(book: BookRecord): string {
  if (book.citationApa?.trim()) return book.citationApa.trim();
  if (book.citationChicago?.trim()) return book.citationChicago.trim();

  const year = formatYear(book.publishedDate);
  const publisher = book.publisher || book.imprint || "GSIhetu Archive";
  const isbn = book.isbn13 ? ` ISBN ${book.isbn13}.` : "";
  return `Ihetu, G. S. (${year}). ${book.title}. ${publisher}.${isbn}`;
}

export default function BooksLibraryClient({
  initialBooks,
}: BooksLibraryClientProps) {
  const {
    data: books = [],
    isLoading,
    isError,
  } = usePublicBooksQuery(
    {},
    initialBooks ? { initialData: initialBooks } : undefined,
  );

  const [query, setQuery] = useState("");
  const [selectedBook, setSelectedBook] = useState<BookRecord | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const flagshipBook = useMemo(() => books[0] ?? null, [books]);

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return books;
    return books.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        (b.subtitle ?? "").toLowerCase().includes(q) ||
        (b.publisher ?? "").toLowerCase().includes(q) ||
        (b.imprint ?? "").toLowerCase().includes(q) ||
        (b.edition ?? "").toLowerCase().includes(q) ||
        (b.isbn13 ?? "").toLowerCase().includes(q) ||
        b.synopsis.toLowerCase().includes(q),
    );
  }, [books, query]);

  async function handleCopyCitation(book: BookRecord) {
    try {
      await navigator.clipboard.writeText(buildCitation(book));
      setCopiedId(book.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard API unavailable in non-HTTPS contexts
    }
  }

  return (
    <>
      {/* Flagship Spotlight */}
      {isLoading && books.length === 0 ? (
        <section className="w-full border-b border-rule/80 bg-paper-subtle/40 py-16 md:py-20">
          <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-12 lg:items-center">
            <div className="mx-auto aspect-3/4 w-72 animate-pulse rounded-3xl bg-paper-subtle lg:col-span-5" />
            <div className="space-y-4 lg:col-span-7">
              <div className="h-6 w-36 animate-pulse rounded-full bg-paper-subtle" />
              <div className="h-12 w-3/4 animate-pulse rounded-2xl bg-paper-subtle" />
              <div className="h-28 w-full animate-pulse rounded-2xl bg-paper-subtle" />
            </div>
          </div>
        </section>
      ) : (
        flagshipBook && (
          <section
            id={flagshipBook.slug}
            className="w-full scroll-mt-24 border-b border-rule/80 bg-gradient-to-b from-paper-subtle/55 via-paper-subtle/30 to-paper py-16 md:py-20"
          >
            <div className="mx-auto max-w-6xl px-6">
              <div className="grid gap-12 rounded-[2.25rem] border border-rule/85 bg-paper/80 p-6 shadow-[0_24px_60px_-30px_rgba(26,26,24,0.22)] backdrop-blur-xs sm:p-10 lg:grid-cols-12 lg:items-center">
                {/* 3D Spotlight Cover */}
                <div className="flex justify-center lg:col-span-5 perspective-[1400px]">
                  <div className="relative aspect-3/4 w-full max-w-72.5 transition-transform duration-500 ease-out transform-3d transform-[rotateY(-12deg)_rotateX(2deg)] hover:-translate-y-2 hover:transform-[rotateY(-3deg)_rotateX(0deg)]">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1.5 -right-3.5 bottom-1.5 w-3.5 rounded-r-xs border-y border-r border-rule bg-[#ece8de] shadow-inner"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 z-20 w-4 bg-linear-to-r from-black/50 via-white/15 to-transparent"
                    />
                    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-rule bg-ink shadow-[18px_24px_40px_rgba(26,26,24,0.24)]">
                      {flagshipBook.cover?.url ? (
                        <Image
                          src={flagshipBook.cover.url}
                          alt={flagshipBook.cover.altText ?? flagshipBook.title}
                          fill
                          priority
                          sizes="300px"
                          className="object-cover opacity-85"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-paper-subtle/10">
                          <BookMarked className="h-10 w-10 text-white/35" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/35 to-black/20" />
                      <div className="relative z-10 flex h-full flex-col justify-between p-7 text-white">
                        <span className="inline-flex w-fit rounded-full border border-emerald-300/30 bg-black/45 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-300 backdrop-blur-xs">
                          Flagship · {formatYear(flagshipBook.publishedDate)}
                        </span>
                        <div className="space-y-2">
                          <h2 className="font-serif text-4xl leading-none">
                            {flagshipBook.title}
                          </h2>
                          <p className="text-xs leading-relaxed text-white/75">
                            {flagshipBook.subtitle ||
                              "Dr. Godswill Sunday Ihetu"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Synopsis & Metadata */}
                <div className="space-y-6 lg:col-span-7">
                  <div className="space-y-3">
                    <Badge
                      variant="outline"
                      className="rounded-full border-accent/35 bg-accent/10 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-accent"
                    >
                      <Star className="mr-1.5 h-3 w-3 fill-current" />
                      Featured Release
                    </Badge>
                    <h2 className="font-serif text-4xl leading-tight text-ink sm:text-5xl">
                      {flagshipBook.title}
                    </h2>
                    {flagshipBook.subtitle && (
                      <p className="font-serif text-lg italic text-ink-muted">
                        {flagshipBook.subtitle}
                      </p>
                    )}
                    <p className="max-w-2xl text-base leading-relaxed text-ink-muted">
                      {flagshipBook.synopsis}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border border-rule/80 bg-paper-subtle/50 p-4">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                        Publisher
                      </p>
                      <p className="mt-1 truncate text-xs font-medium text-ink">
                        {flagshipBook.publisher ||
                          flagshipBook.imprint ||
                          "Archive Edition"}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-rule/80 bg-paper-subtle/50 p-4">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                        Edition
                      </p>
                      <p className="mt-1 truncate text-xs font-medium text-ink">
                        {flagshipBook.edition ||
                          formatYear(flagshipBook.publishedDate)}
                      </p>
                    </div>
                    <div className="col-span-2 rounded-2xl border border-rule/80 bg-paper-subtle/50 p-4 sm:col-span-1">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                        Pages
                      </p>
                      <p className="mt-1 font-mono text-xs font-medium text-ink">
                        {flagshipBook.pageCount ?? "Pending"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-1">
                    <Button
                      size="lg"
                      onClick={() => setSelectedBook(flagshipBook)}
                      className="h-11 cursor-pointer rounded-full bg-accent px-6 text-xs font-medium uppercase tracking-[0.16em] text-paper shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-hover"
                    >
                      <BookOpen className="mr-2 h-3.5 w-3.5" />
                      Inspect &amp; Cite
                    </Button>
                    {flagshipBook.buyOrRefUrl && (
                      <Link
                        href={flagshipBook.buyOrRefUrl}
                        target={
                          flagshipBook.buyOrRefUrl.startsWith("http")
                            ? "_blank"
                            : undefined
                        }
                        rel={
                          flagshipBook.buyOrRefUrl.startsWith("http")
                            ? "noopener noreferrer"
                            : undefined
                        }
                        className={cn(
                          buttonVariants({ variant: "outline", size: "lg" }),
                          "h-11 rounded-full border-ink/80 bg-paper px-6 text-xs font-medium uppercase tracking-[0.16em] text-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-paper",
                        )}
                      >
                        <FileText className="mr-2 h-3.5 w-3.5" />
                        Edition Link
                        <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )
      )}

      {/* Search & Archive Grid */}
      <main className="mx-auto max-w-6xl space-y-12 px-6 py-16 md:py-20">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-full border border-rule/80 bg-paper-subtle/40 px-4 py-2.5 sm:px-5">
          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, publisher, ISBN..."
              className="h-9 w-full rounded-full border border-rule bg-paper pl-9 pr-4 text-xs text-ink placeholder:text-ink-muted/70 focus:border-ink focus:outline-none"
            />
          </div>

          <p className="px-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
            Showing {filteredBooks.length}{" "}
            {filteredBooks.length === 1 ? "record" : "records"}
          </p>
        </div>

        {isError ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-rule bg-paper-subtle/40 px-6 py-16 text-center">
            <BookMarked className="mb-3 h-7 w-7 text-ink-muted/60" />
            <p className="font-serif text-2xl text-ink">
              Unable to load publications
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Please refresh the page to try again.
            </p>
          </div>
        ) : !isLoading && filteredBooks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-rule bg-paper-subtle/40 px-6 py-16 text-center">
            <BookMarked className="mb-3 h-7 w-7 text-ink-muted/60" />
            <p className="font-serif text-2xl text-ink">
              No matching volumes found
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Try a different title, publisher, or ISBN search.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filteredBooks.map((book, idx) => {
              const year = formatYear(book.publishedDate);
              return (
                <RevealOnScroll key={book.id}>
                  <Card className="group flex h-full flex-col justify-between gap-0 overflow-hidden rounded-[2rem] border-rule/90 bg-paper p-0 shadow-2xs transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-accent/60 hover:shadow-[0_22px_45px_-16px_rgba(26,26,24,0.2)]">
                    <div>
                      {/* 3D Book Shelf Stage */}
                      <div className="relative flex items-center justify-center border-b border-rule/70 bg-paper-subtle/60 px-6 py-10 perspective-distant">
                        <div className="relative aspect-3/4 w-42.5 transition-transform duration-500 ease-out transform-3d transform-[rotateY(-14deg)_rotateX(2deg)] group-hover:-translate-y-1.5 group-hover:transform-[rotateY(-4deg)_rotateX(0deg)]">
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1 -right-2.25 bottom-1 w-2.25 rounded-r-xs border-y border-r border-rule bg-[#ece8de] shadow-inner"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-0 z-20 w-2.5 bg-linear-to-r from-black/45 via-white/15 to-transparent"
                          />
                          <div className="relative h-full w-full overflow-hidden rounded-xl border border-rule bg-ink shadow-[12px_16px_26px_rgba(26,26,24,0.2)]">
                            {book.cover?.url ? (
                              <Image
                                src={book.cover.url}
                                alt={book.cover.altText ?? book.title}
                                fill
                                sizes="180px"
                                className="object-cover opacity-85 transition-transform duration-500 group-hover:scale-[1.04]"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-paper-subtle/15">
                                <BookMarked className="h-8 w-8 text-white/35" />
                              </div>
                            )}
                            <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/35 to-black/20" />
                            <div className="relative z-10 flex h-full flex-col justify-between p-4 text-left text-white">
                              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/75">
                                {year}
                              </span>
                              <div className="space-y-1">
                                <p className="font-serif text-lg leading-tight">
                                  {book.title}
                                </p>
                                {book.subtitle && (
                                  <p className="line-clamp-2 text-[10px] text-white/70">
                                    {book.subtitle}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Metadata & Copy */}
                      <CardHeader className="space-y-2.5 p-6 pb-2">
                        <div className="flex items-center justify-between gap-2 text-[10px] font-medium uppercase tracking-[0.18em]">
                          <span className="truncate rounded-full bg-paper-subtle px-2.5 py-0.5 text-accent">
                            {book.publisher ||
                              book.imprint ||
                              "Archive Edition"}
                          </span>
                          <span className="shrink-0 font-mono text-ink-muted">
                            {year}
                            {book.pageCount ? ` · ${book.pageCount}p` : ""}
                          </span>
                        </div>
                        <h3 className="font-serif text-2xl leading-snug text-ink transition-colors group-hover:text-accent">
                          {book.title}
                        </h3>
                        {book.subtitle && (
                          <p className="text-xs italic text-ink-muted">
                            {book.subtitle}
                          </p>
                        )}
                      </CardHeader>

                      <CardContent className="px-6 pt-2 pb-5">
                        <p className="line-clamp-3 text-sm leading-relaxed text-ink-muted">
                          {book.synopsis}
                        </p>
                      </CardContent>
                    </div>

                    <CardFooter className="flex items-center justify-between gap-2 border-t border-rule/70 bg-paper-subtle/35 px-6 py-4 text-xs">
                      <button
                        type="button"
                        onClick={() => setSelectedBook(book)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rule/80 bg-paper px-3.5 py-1.5 font-medium uppercase tracking-[0.14em] text-ink transition-all duration-200 hover:border-accent hover:bg-accent hover:text-paper"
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
              );
            })}
          </div>
        )}
      </main>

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
            className="relative w-full max-w-2xl overflow-hidden rounded-[2rem] border border-rule/90 bg-paper text-ink shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/15 bg-[#090d0b] px-6 py-5 text-white">
              <div className="space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-300">
                  {selectedBook.publisher ||
                    selectedBook.imprint ||
                    "Published Edition"}{" "}
                  · {formatYear(selectedBook.publishedDate)}
                  {selectedBook.pageCount
                    ? ` · ${selectedBook.pageCount} pages`
                    : ""}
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
                className="cursor-pointer rounded-full border border-white/20 p-1.5 text-white/75 transition-colors hover:border-white hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-6 p-6">
              <p className="text-sm leading-relaxed text-ink/90">
                {selectedBook.synopsis}
              </p>

              {/* Source Citation Box */}
              <div className="space-y-2 rounded-2xl border border-rule bg-paper-subtle/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
                    <FileText className="h-3.5 w-3.5" />
                    Archive Citation
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCitation(selectedBook)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rule bg-paper px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-ink transition-colors hover:border-accent hover:text-accent"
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
                  {buildCitation(selectedBook)}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedBook(null)}
                  className="h-10 cursor-pointer rounded-full border-ink/80 px-5 text-xs uppercase tracking-[0.14em] text-ink hover:border-accent hover:bg-accent hover:text-paper"
                >
                  Close
                </Button>

                {selectedBook.buyOrRefUrl && (
                  <Link
                    href={selectedBook.buyOrRefUrl}
                    target={
                      selectedBook.buyOrRefUrl.startsWith("http")
                        ? "_blank"
                        : undefined
                    }
                    rel={
                      selectedBook.buyOrRefUrl.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className={cn(
                      buttonVariants({ size: "default" }),
                      "h-10 rounded-full bg-accent px-5 text-xs font-medium uppercase tracking-[0.14em] text-paper hover:bg-accent-hover",
                    )}
                  >
                    Request or view record
                    <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
