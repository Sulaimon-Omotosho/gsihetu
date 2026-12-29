"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, BookMarked, Lock, Pencil, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BookRecord } from "@/hooks/use-books";

interface BookSpotlightCardProps {
  book: BookRecord;
  onEdit: (book: BookRecord) => void;
}

function formatYear(iso: string | null) {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date.getUTCFullYear();
}

export function BookSpotlightCard({ book, onEdit }: BookSpotlightCardProps) {
  const year = formatYear(book.publishedDate);
  const isPublished = book.status === "PUBLISHED";

  return (
    <section className="relative overflow-hidden rounded-3xl border border-rule/90 bg-linear-to-br from-paper via-paper to-paper-subtle/60 p-6 shadow-xs sm:p-8 md:p-10">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-[220px_1fr] md:items-center">
        {/* 3D Perspective Book Cover */}
        <div className="flex flex-col items-center perspective-[1400px]">
          <div className="group relative aspect-3/4 w-48 transition-transform duration-500 ease-out transform-3d transform-[rotateY(-14deg)_rotateX(3deg)] hover:-translate-y-2 hover:transform-[rotateY(-4deg)_rotateX(1deg)] md:w-full">
            {/* Page-edge thickness on the right */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1.5 -right-3 bottom-1.5 w-3 rounded-r-xs border-y border-r border-rule bg-[#ece8de] shadow-inner"
            />

            {/* Spine crease highlight on the left */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-20 w-3.5 bg-linear-to-r from-black/50 via-white/20 to-transparent"
            />

            <div className="relative h-full w-full overflow-hidden rounded-xl border border-rule bg-ink shadow-[16px_22px_36px_rgba(26,26,24,0.22)] transition-shadow duration-500 group-hover:shadow-[20px_28px_42px_rgba(26,26,24,0.28)]">
              {book.cover?.url ? (
                <Image
                  src={book.cover.url}
                  alt={book.cover.altText ?? book.title}
                  fill
                  sizes="220px"
                  className="object-cover opacity-90 transition-transform duration-500 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-paper-subtle/15 p-4 text-center text-white/60">
                  <BookMarked className="mb-2 h-7 w-7" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em]">
                    No Cover
                  </span>
                </div>
              )}

              <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/25 to-black/15" />
              <div className="relative z-10 flex h-full flex-col justify-between p-4 text-left text-white">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/75">
                  {year ?? "Archive"}
                </span>
                <p className="line-clamp-2 font-serif text-lg leading-tight">
                  {book.title}
                </p>
              </div>
            </div>
          </div>

          {/* Shelf ledge shadow */}
          <div
            aria-hidden="true"
            className="mt-4 h-2.5 w-44 rounded-full bg-linear-to-b from-ink/20 to-transparent blur-[1.5px] md:w-full"
          />
        </div>

        {/* Metadata & Actions */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/35 bg-accent/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
              <Star className="h-3 w-3 fill-current" />
              {isPublished ? "Main Display Book" : "Latest Draft"}
            </span>
            {isPublished && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-paper-subtle px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                <Lock className="h-3 w-3" />
                Locked
              </span>
            )}
            {year && (
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                {year}
              </span>
            )}
            {book.publisher && (
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                · {book.publisher}
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            <h3 className="font-serif text-3xl tracking-tight text-ink sm:text-4xl">
              {book.title}
            </h3>
            {book.subtitle && (
              <p className="font-serif italic text-base text-ink-muted sm:text-lg">
                {book.subtitle}
              </p>
            )}
          </div>

          <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
            {book.synopsis}
          </p>

          <div className="grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-rule/80 bg-paper/90 px-3.5 py-2.5">
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-muted">
                Edition
              </p>
              <p className="mt-0.5 truncate text-xs font-medium text-ink">
                {book.edition || "Standard"}
              </p>
            </div>
            <div className="rounded-2xl border border-rule/80 bg-paper/90 px-3.5 py-2.5">
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-muted">
                Pages
              </p>
              <p className="mt-0.5 font-mono text-xs font-medium text-ink">
                {book.pageCount ?? "—"}
              </p>
            </div>
            <div className="col-span-2 rounded-2xl border border-rule/80 bg-paper/90 px-3.5 py-2.5 sm:col-span-1">
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-muted">
                ISBN-13
              </p>
              <p className="mt-0.5 truncate font-mono text-xs font-medium text-ink">
                {book.isbn13 || "Pending"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {!isPublished && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(book)}
                className="h-9 cursor-pointer rounded-full border-rule bg-paper px-4 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors hover:border-ink"
              >
                <Pencil className="mr-1.5 h-3 w-3" />
                Edit Main Book
              </Button>
            )}

            {book.buyOrRefUrl && (
              <Button
                variant="ghost"
                size="sm"
                nativeButton={false}
                render={
                  <Link
                    href={book.buyOrRefUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
                className="h-9 rounded-full px-3.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted hover:text-ink"
              >
                Edition Link
                <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
