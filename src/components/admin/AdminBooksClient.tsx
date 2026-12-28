"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import {
  ArrowUpRight,
  BookMarked,
  BookPlus,
  Pencil,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  deleteBookAction,
  setMainBookAction,
  upsertBookAction,
} from "@/app/admin/books/actions";
import Image from "next/image";

export interface BookItem {
  id: string;
  title: string;
  subtitle: string | null;
  slug: string;
  synopsis: string;
  publisher: string | null;
  imprint: string | null;
  edition: string | null;
  isbn10: string | null;
  isbn13: string | null;
  pageCount: number | null;
  publishedDate: string | null;
  buyOrRefUrl: string | null;
  status: string;
  coverId: string | null;
  coverUrl: string | null;
}

interface AdminBooksClientProps {
  books: BookItem[];
  mainBookId: string | null;
}

function formatYear(iso: string | null) {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date.getUTCFullYear();
}

function toDateInputValue(iso: string | null) {
  if (!iso) return "";
  return iso.slice(0, 10);
}

export default function AdminBooksClient({
  books,
  mainBookId,
}: AdminBooksClientProps) {
  const [query, setQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<BookItem | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const mainBook = useMemo(
    () => books.find((b) => b.id === mainBookId) ?? books[0] ?? null,
    [books, mainBookId],
  );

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
        (b.isbn10 ?? "").toLowerCase().includes(q) ||
        (b.isbn13 ?? "").toLowerCase().includes(q) ||
        b.status.toLowerCase().includes(q),
    );
  }, [books, query]);

  useEffect(() => {
    if (!drawerOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  function openCreateDrawer() {
    setEditingBook(null);
    setFormError(null);
    setDrawerOpen(true);
  }

  function openEditDrawer(book: BookItem) {
    setEditingBook(book);
    setFormError(null);
    setDrawerOpen(true);
  }

  function handleSave(formData: FormData) {
    setFormError(null);
    startTransition(async () => {
      const res = await upsertBookAction(formData);
      if (res?.error) {
        setFormError(res.error);
        return;
      }
      setDrawerOpen(false);
    });
  }

  function handleSetMain(id: string) {
    startTransition(async () => {
      await setMainBookAction(id);
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteBookAction(id);
    });
  }

  return (
    <div className="space-y-10">
      {/* Masthead */}
      <section className="flex flex-col justify-between gap-6 border-b border-rule pb-8 md:flex-row md:items-end">
        <div className="space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-muted">
            Catalog Desk · Publications
          </p>
          <h2 className="font-serif text-3xl tracking-tight text-ink sm:text-4xl">
            Books & <span className="italic">Volumes</span>
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-ink-muted">
            Upload editions, refine metadata, and manage the published catalog
            displayed across the portfolio and reading room.
          </p>
        </div>

        <Button
          size="sm"
          onClick={openCreateDrawer}
          className="h-9 cursor-pointer rounded-none bg-ink px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-paper hover:bg-accent"
        >
          <BookPlus className="mr-1.5 h-3.5 w-3.5" />
          <span>Add Book</span>
        </Button>
      </section>

      {/* Main / Spotlight Book */}
      {mainBook && (
        <section className="border border-rule bg-paper-subtle/40 p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-[180px_1fr] md:items-center">
            <div className="mx-auto aspect-3/4 w-44 overflow-hidden border border-rule bg-paper md:mx-0 md:w-full">
              {mainBook.coverUrl ? (
                <Image
                  src={mainBook.coverUrl}
                  alt={mainBook.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
                  <BookMarked className="mb-2 h-6 w-6 text-ink-muted/60" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                    No Cover
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 border border-accent/40 bg-paper px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                  <Star className="h-3 w-3 fill-current" />
                  {mainBook.status === "PUBLISHED"
                    ? "Main Display Book"
                    : "Latest Draft"}
                </span>
                {formatYear(mainBook.publishedDate) && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                    {formatYear(mainBook.publishedDate)}
                  </span>
                )}
                {mainBook.publisher && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                    · {mainBook.publisher}
                  </span>
                )}
              </div>

              <div>
                <h3 className="font-serif text-2xl text-ink sm:text-3xl">
                  {mainBook.title}
                </h3>
                {mainBook.subtitle && (
                  <p className="mt-1 font-serif italic text-base text-ink-muted">
                    {mainBook.subtitle}
                  </p>
                )}
              </div>

              <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
                {mainBook.synopsis}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openEditDrawer(mainBook)}
                  className="h-8 cursor-pointer rounded-none border-rule bg-paper px-3.5 font-mono text-[10px] uppercase tracking-[0.16em]"
                >
                  <Pencil className="mr-1.5 h-3 w-3" />
                  Edit Main Book
                </Button>
                {mainBook.buyOrRefUrl && (
                  <Button
                    variant="ghost"
                    size="sm"
                    nativeButton={false}
                    render={
                      <Link
                        href={mainBook.buyOrRefUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    }
                    className="h-8 rounded-none px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted hover:text-ink"
                  >
                    Edition Link
                    <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Search & Count Bar */}
      <section className="flex flex-col justify-between gap-4 border-b border-rule pb-4 sm:flex-row sm:items-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
          Catalog ({filteredBooks.length}{" "}
          {filteredBooks.length === 1 ? "volume" : "volumes"})
        </p>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title, publisher, ISBN..."
            className="h-9 w-full border border-rule bg-paper pl-9 pr-3 text-xs text-ink placeholder:text-ink-muted/70 focus:border-ink focus:outline-none"
          />
        </div>
      </section>

      {/* Catalog Grid */}
      {filteredBooks.length === 0 ? (
        <section className="flex flex-col items-center justify-center border border-rule bg-paper px-6 py-16 text-center">
          <BookMarked className="mb-3 h-6 w-6 text-ink-muted/60" />
          <p className="font-serif text-xl text-ink">No books in catalog</p>
          <p className="mt-1 max-w-xs text-xs text-ink-muted">
            Add a publication to feature on the portfolio and reading room.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={openCreateDrawer}
            className="mt-5 cursor-pointer rounded-none border-rule font-mono text-[10px] uppercase tracking-[0.16em]"
          >
            Add First Book
          </Button>
        </section>
      ) : (
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredBooks.map((book) => {
            const isMain = book.id === mainBook?.id;
            const year = formatYear(book.publishedDate);

            return (
              <article
                key={book.id}
                className="group flex flex-col justify-between border border-rule bg-paper transition-colors hover:border-ink"
              >
                <div>
                  <div className="relative aspect-4/3 w-full overflow-hidden border-b border-rule bg-paper-subtle/50">
                    {book.coverUrl ? (
                      <Image
                        src={book.coverUrl}
                        alt={book.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <BookMarked className="h-8 w-8 text-ink-muted/40" />
                      </div>
                    )}

                    <span
                      className={`absolute left-3 top-3 border px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] ${
                        isMain
                          ? "border-ink/20 bg-ink text-paper"
                          : book.status === "PUBLISHED"
                            ? "border-accent/40 bg-paper text-accent"
                            : "border-rule bg-paper-subtle text-ink-muted"
                      }`}
                    >
                      {isMain ? "Main Display" : book.status}
                    </span>
                  </div>

                  <div className="space-y-2 p-5">
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                      <span>
                        {book.publisher || book.imprint || "Archive Edition"}
                      </span>
                      <span>{year ?? "—"}</span>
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

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditDrawer(book)}
                      className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink transition-colors hover:text-accent"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>

                    {book.status !== "PUBLISHED" && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleSetMain(book.id)}
                        className="inline-flex cursor-pointer items-center gap-1 border-l border-rule pl-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted transition-colors hover:text-accent disabled:opacity-50"
                      >
                        <Star className="h-3 w-3" />
                        Publish
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDelete(book.id)}
                    className="cursor-pointer p-1 text-ink-muted transition-colors hover:text-red-700 disabled:opacity-50"
                    aria-label={`Delete ${book.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Slow Slide-Over Add / Edit Drawer */}
      <div
        className={`fixed inset-0 z-50 flex justify-end transition-opacity duration-500 ease-in-out ${
          drawerOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        role="dialog"
        aria-modal={drawerOpen}
        aria-hidden={!drawerOpen}
        aria-labelledby="book-drawer-title"
      >
        <div
          onClick={() => setDrawerOpen(false)}
          className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
        />

        <div
          className={`relative flex h-full w-full max-w-lg flex-col border-l border-rule bg-paper transition-transform duration-500 ease-in-out ${
            drawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-rule px-6 py-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                Catalog Desk
              </p>
              <h3
                id="book-drawer-title"
                className="font-serif text-xl text-ink"
              >
                {editingBook ? "Edit Volume" : "Add Book"}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="cursor-pointer p-1.5 text-ink-muted hover:text-ink"
              aria-label="Close drawer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form
            key={editingBook?.id ?? "new-book"}
            action={handleSave}
            className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-6"
          >
            <div className="space-y-5">
              {editingBook && (
                <input type="hidden" name="id" value={editingBook.id} />
              )}

              {formError && (
                <p className="border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {formError}
                </p>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="book-title"
                  className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                >
                  Title *
                </label>
                <input
                  id="book-title"
                  name="title"
                  required
                  defaultValue={editingBook?.title ?? ""}
                  placeholder="Quest for Green"
                  className="h-10 w-full border border-rule bg-paper px-3 font-serif text-base text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="book-subtitle"
                  className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                >
                  Subtitle
                </label>
                <input
                  id="book-subtitle"
                  name="subtitle"
                  defaultValue={editingBook?.subtitle ?? ""}
                  placeholder="Energy Transition, Policy & Stewardship"
                  className="h-9 w-full border border-rule bg-paper px-3 text-xs text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="book-publisher"
                    className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                  >
                    Publisher
                  </label>
                  <input
                    id="book-publisher"
                    name="publisher"
                    defaultValue={editingBook?.publisher ?? ""}
                    placeholder="Publisher Name"
                    className="h-9 w-full border border-rule bg-paper px-3 text-xs text-ink focus:border-ink focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="book-imprint"
                    className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                  >
                    Imprint
                  </label>
                  <input
                    id="book-imprint"
                    name="imprint"
                    defaultValue={editingBook?.imprint ?? ""}
                    placeholder="Imprint Name"
                    className="h-9 w-full border border-rule bg-paper px-3 text-xs text-ink focus:border-ink focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="book-edition"
                    className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                  >
                    Edition
                  </label>
                  <input
                    id="book-edition"
                    name="edition"
                    defaultValue={editingBook?.edition ?? ""}
                    placeholder="First Edition"
                    className="h-9 w-full border border-rule bg-paper px-3 text-xs text-ink focus:border-ink focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="book-date"
                    className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                  >
                    Published Date
                  </label>
                  <input
                    id="book-date"
                    name="publishedDate"
                    type="date"
                    defaultValue={toDateInputValue(
                      editingBook?.publishedDate ?? null,
                    )}
                    className="h-9 w-full border border-rule bg-paper px-3 font-mono text-xs text-ink focus:border-ink focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="book-isbn13"
                    className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                  >
                    ISBN-13
                  </label>
                  <input
                    id="book-isbn13"
                    name="isbn13"
                    defaultValue={editingBook?.isbn13 ?? ""}
                    placeholder="978-..."
                    className="h-9 w-full border border-rule bg-paper px-3 font-mono text-xs text-ink focus:border-ink focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="book-isbn10"
                    className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                  >
                    ISBN-10
                  </label>
                  <input
                    id="book-isbn10"
                    name="isbn10"
                    defaultValue={editingBook?.isbn10 ?? ""}
                    placeholder="0-..."
                    className="h-9 w-full border border-rule bg-paper px-3 font-mono text-xs text-ink focus:border-ink focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="book-pages"
                    className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                  >
                    Page Count
                  </label>
                  <input
                    id="book-pages"
                    name="pageCount"
                    type="number"
                    min={1}
                    defaultValue={editingBook?.pageCount ?? ""}
                    placeholder="320"
                    className="h-9 w-full border border-rule bg-paper px-3 font-mono text-xs text-ink focus:border-ink focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="book-status"
                    className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                  >
                    Status
                  </label>
                  <select
                    id="book-status"
                    name="status"
                    defaultValue={editingBook?.status ?? "DRAFT"}
                    className="h-9 w-full border border-rule bg-paper px-3 font-mono text-xs uppercase text-ink focus:border-ink focus:outline-none"
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="book-slug"
                  className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                >
                  Slug
                </label>
                <input
                  id="book-slug"
                  name="slug"
                  defaultValue={editingBook?.slug ?? ""}
                  placeholder="quest-for-green"
                  className="h-9 w-full border border-rule bg-paper px-3 font-mono text-xs text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="book-buy"
                  className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                >
                  Edition / Purchase URL
                </label>
                <input
                  id="book-buy"
                  name="buyOrRefUrl"
                  defaultValue={editingBook?.buyOrRefUrl ?? ""}
                  placeholder="https://..."
                  className="h-9 w-full border border-rule bg-paper px-3 font-mono text-xs text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="book-synopsis"
                  className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                >
                  Synopsis *
                </label>
                <textarea
                  id="book-synopsis"
                  name="synopsis"
                  required
                  rows={5}
                  defaultValue={editingBook?.synopsis ?? ""}
                  placeholder="Editorial summary for the catalog and featured spotlight."
                  className="w-full border border-rule bg-paper px-3 py-2 text-xs leading-relaxed text-ink focus:border-ink focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-8 flex items-center justify-end gap-3 border-t border-rule pt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setDrawerOpen(false)}
                className="h-9 cursor-pointer rounded-none border-rule px-4 font-mono text-[10px] uppercase tracking-[0.16em]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isPending}
                className="h-9 cursor-pointer rounded-none bg-ink px-5 font-mono text-[10px] uppercase tracking-[0.16em] text-paper hover:bg-accent disabled:opacity-60"
              >
                {isPending ? "Saving..." : "Save Volume"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
