// "use client";

// import Image from "next/image";
// import { Archive, BookMarked, Pencil, Star, Trash2 } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import type { BookRecord } from "@/hooks/use-books";

// interface BookCatalogGridProps {
//   books: BookRecord[];
//   mainBookId: string | null;
//   isMutating: boolean;
//   onEdit: (book: BookRecord) => void;
//   onPublish: (book: BookRecord) => void;
//   onArchive: (book: BookRecord) => void;
//   onDelete: (id: string) => void;
//   onCreate: () => void;
// }

// function formatYear(iso: string | null) {
//   if (!iso) return null;
//   const date = new Date(iso);
//   return Number.isNaN(date.getTime()) ? null : date.getUTCFullYear();
// }

// export function BookCatalogGrid({
//   books,
//   mainBookId,
//   isMutating,
//   onEdit,
//   onPublish,
//   onArchive,
//   onDelete,
//   onCreate,
// }: BookCatalogGridProps) {
//   if (books.length === 0) {
//     return (
//       <section className="flex flex-col items-center justify-center rounded-3xl border border-rule bg-paper px-6 py-16 text-center">
//         <BookMarked className="mb-3 h-6 w-6 text-ink-muted/60" />
//         <p className="font-serif text-xl text-ink">No books in catalog</p>
//         <p className="mt-1 max-w-xs text-xs text-ink-muted">
//           Add a publication to feature on the portfolio and reading room.
//         </p>
//         <Button
//           variant="outline"
//           size="sm"
//           onClick={onCreate}
//           className="mt-5 cursor-pointer rounded-full border-rule font-mono text-[10px] uppercase tracking-[0.16em]"
//         >
//           Add First Book
//         </Button>
//       </section>
//     );
//   }

//   return (
//     <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
//       {books.map((book) => {
//         const isMain = book.id === mainBookId;
//         const isPublished = book.status === "PUBLISHED";
//         const year = formatYear(book.publishedDate);

//         return (
//           <article
//             key={book.id}
//             className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-rule/90 bg-paper shadow-2xs transition-all hover:-translate-y-0.5 hover:border-ink/40 hover:shadow-md"
//           >
//             <div>
//               <div className="relative aspect-4/3 w-full overflow-hidden border-b border-rule/70 bg-paper-subtle/50">
//                 {book.cover?.url ? (
//                   <Image
//                     src={book.cover.url}
//                     alt={book.cover.altText ?? book.title}
//                     fill
//                     sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
//                     className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
//                   />
//                 ) : (
//                   <div className="flex h-full w-full items-center justify-center">
//                     <BookMarked className="h-8 w-8 text-ink-muted/40" />
//                   </div>
//                 )}

//                 <span
//                   className={`absolute left-3.5 top-3.5 rounded-full border px-3 py-1 font-mono text-[9px] uppercase tracking-[0.18em] backdrop-blur-xs ${
//                     isMain
//                       ? "border-ink/20 bg-ink text-paper"
//                       : isPublished
//                         ? "border-accent/40 bg-paper/95 text-accent"
//                         : "border-rule bg-paper-subtle/95 text-ink-muted"
//                   }`}
//                 >
//                   {isMain ? "Main Display" : book.status}
//                 </span>
//               </div>

//               <div className="space-y-2 p-5">
//                 <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
//                   <span>
//                     {book.publisher || book.imprint || "Archive Edition"}
//                   </span>
//                   <span>{year ?? "—"}</span>
//                 </div>
//                 <h3 className="font-serif text-xl leading-snug text-ink">
//                   {book.title}
//                 </h3>
//                 {book.subtitle && (
//                   <p className="font-serif italic text-xs text-ink-muted">
//                     {book.subtitle}
//                   </p>
//                 )}
//                 <p className="line-clamp-3 pt-1 text-xs leading-relaxed text-ink-muted">
//                   {book.synopsis}
//                 </p>
//               </div>
//             </div>

//             <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule/70 bg-paper-subtle/25 px-5 py-3.5">
//               <div className="flex items-center gap-2">
//                 {!isPublished ? (
//                   <>
//                     <button
//                       type="button"
//                       onClick={() => onEdit(book)}
//                       className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink transition-colors hover:text-accent"
//                     >
//                       <Pencil className="h-3 w-3" />
//                       Edit
//                     </button>

//                     <button
//                       type="button"
//                       disabled={isMutating}
//                       onClick={() => onPublish(book)}
//                       className="inline-flex cursor-pointer items-center gap-1 border-l border-rule pl-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted transition-colors hover:text-accent disabled:opacity-50"
//                     >
//                       <Star className="h-3 w-3" />
//                       Publish
//                     </button>
//                   </>
//                 ) : (
//                   <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-muted">
//                     Published · Locked
//                   </span>
//                 )}
//               </div>

//               <div className="flex items-center gap-1.5">
//                 {isPublished && book.status !== "ARCHIVED" && (
//                   <button
//                     type="button"
//                     disabled={isMutating}
//                     onClick={() => onArchive(book)}
//                     className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted transition-colors hover:bg-paper-subtle hover:text-ink disabled:opacity-50"
//                   >
//                     <Archive className="h-3 w-3" />
//                     Archive
//                   </button>
//                 )}

//                 <button
//                   type="button"
//                   disabled={isMutating}
//                   onClick={() => onDelete(book.id)}
//                   className="cursor-pointer rounded-full p-1.5 text-ink-muted transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
//                   aria-label={`Delete ${book.title}`}
//                 >
//                   <Trash2 className="h-3.5 w-3.5" />
//                 </button>
//               </div>
//             </div>
//           </article>
//         );
//       })}
//     </section>
//   );
// }

"use client";

import Image from "next/image";
import { Archive, BookMarked, Lock, Pencil, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BookRecord } from "@/hooks/use-books";

interface BookCatalogGridProps {
  books: BookRecord[];
  mainBookId: string | null;
  isMutating: boolean;
  onEdit: (book: BookRecord) => void;
  onPublish: (book: BookRecord) => void;
  onArchive: (book: BookRecord) => void;
  onDelete: (id: string) => void;
  onCreate: () => void;
}

function formatYear(iso: string | null) {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date.getUTCFullYear();
}

export function BookCatalogGrid({
  books,
  mainBookId,
  isMutating,
  onEdit,
  onPublish,
  onArchive,
  onDelete,
  onCreate,
}: BookCatalogGridProps) {
  if (books.length === 0) {
    return (
      <section className="flex flex-col items-center justify-center rounded-3xl border border-rule bg-paper px-6 py-16 text-center">
        <BookMarked className="mb-3 h-6 w-6 text-ink-muted/60" />
        <p className="font-serif text-xl text-ink">No books in catalog</p>
        <p className="mt-1 max-w-xs text-xs text-ink-muted">
          Add a publication to feature on the portfolio and reading room.
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={onCreate}
          className="mt-5 cursor-pointer rounded-full border-rule font-mono text-[10px] uppercase tracking-[0.16em]"
        >
          Add First Book
        </Button>
      </section>
    );
  }

  return (
    <section className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
      {books.map((book) => {
        const isMain = book.id === mainBookId;
        const isPublished = book.status === "PUBLISHED";
        const year = formatYear(book.publishedDate);

        return (
          <article
            key={book.id}
            className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-rule/90 bg-paper shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-ink/40 hover:shadow-md"
          >
            <div>
              {/* 3D Perspective Shelf Stage */}
              <div className="relative flex flex-col items-center justify-center border-b border-rule/70 bg-linear-to-b from-paper-subtle/70 to-paper-subtle/35 px-6 py-9 perspective-[1400px]">
                <span
                  className={`absolute left-3.5 top-3.5 z-30 rounded-full border px-3 py-1 font-mono text-[9px] uppercase tracking-[0.18em] backdrop-blur-xs ${
                    isMain
                      ? "border-ink/20 bg-ink text-paper"
                      : isPublished
                        ? "border-accent/40 bg-paper/95 text-accent"
                        : "border-rule bg-paper-subtle/95 text-ink-muted"
                  }`}
                >
                  {isMain ? "Main Display" : book.status}
                </span>

                <div className="relative aspect-3/4 w-40 transition-transform duration-500 ease-out transform-3d transform-[rotateY(-14deg)_rotateX(3deg)] group-hover:-translate-y-1.5 group-hover:transform-[rotateY(-4deg)_rotateX(1deg)]">
                  {/* Page-edge thickness on the right */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1 -right-2.5 bottom-1 w-2.5 rounded-r-xs border-y border-r border-rule bg-[#ece8de] shadow-inner"
                  />

                  {/* Spine crease highlight on the left */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 z-20 w-2.5 bg-linear-to-r from-black/50 via-white/20 to-transparent"
                  />

                  <div className="relative h-full w-full overflow-hidden rounded-lg border border-rule bg-ink shadow-[12px_16px_26px_rgba(26,26,24,0.22)] transition-shadow duration-500 group-hover:shadow-[16px_22px_32px_rgba(26,26,24,0.28)]">
                    {book.cover?.url ? (
                      <Image
                        src={book.cover.url}
                        alt={book.cover.altText ?? book.title}
                        fill
                        sizes="180px"
                        className="object-cover opacity-90 transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-paper-subtle/15">
                        <BookMarked className="h-8 w-8 text-white/40" />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/25 to-black/15" />
                    <div className="relative z-10 flex h-full flex-col justify-between p-3.5 text-left text-white">
                      <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/75">
                        {year ?? "Archive"}
                      </span>
                      <p className="line-clamp-2 font-serif text-base leading-tight">
                        {book.title}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Shelf ledge shadow */}
                <div
                  aria-hidden="true"
                  className="mt-3.5 h-2 w-36 rounded-full bg-linear-to-b from-ink/20 to-transparent blur-[1px]"
                />
              </div>

              {/* Metadata & Synopsis */}
              <div className="space-y-2 p-5">
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                  <span className="truncate">
                    {book.publisher || book.imprint || "Archive Edition"}
                  </span>
                  <span className="shrink-0">{year ?? "—"}</span>
                </div>
                <h3 className="font-serif text-xl leading-snug text-ink">
                  {book.title}
                </h3>
                {book.subtitle && (
                  <p className="font-serif italic text-xs text-ink-muted">
                    {book.subtitle}
                  </p>
                )}
                <p className="line-clamp-3 pt-1 text-xs leading-relaxed text-ink-muted">
                  {book.synopsis}
                </p>
              </div>
            </div>

            {/* Card Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule/70 bg-paper-subtle/25 px-5 py-3.5">
              <div className="flex items-center gap-2">
                {!isPublished ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onEdit(book)}
                      className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink transition-colors hover:text-accent"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>

                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => onPublish(book)}
                      className="inline-flex cursor-pointer items-center gap-1 border-l border-rule pl-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted transition-colors hover:text-accent disabled:opacity-50"
                    >
                      <Star className="h-3 w-3" />
                      Publish
                    </button>
                  </>
                ) : (
                  <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-ink-muted">
                    <Lock className="h-3 w-3" />
                    Published · Locked
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {isPublished && book.status !== "ARCHIVED" && (
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => onArchive(book)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted transition-colors hover:bg-paper-subtle hover:text-ink disabled:opacity-50"
                  >
                    <Archive className="h-3 w-3" />
                    Archive
                  </button>
                )}

                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => onDelete(book.id)}
                  className="cursor-pointer rounded-full p-1.5 text-ink-muted transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                  aria-label={`Delete ${book.title}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
