"use client";

import { useMemo, useState } from "react";
import { BookPlus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BookSpotlightCard } from "@/components/admin/books/BookSpotlightCard";
import { BookCatalogGrid } from "@/components/admin/books/BookCatalogGrid";
import { BookDrawerForm } from "@/components/admin/books/BookDrawerForm";
import {
  useAdminBooksQuery,
  useDeleteBookMutation,
  useUpdateBookMutation,
  type BookRecord,
} from "@/hooks/use-books";

interface AdminBooksClientProps {
  initialBooks: BookRecord[];
  mainBookId: string | null;
}

export default function AdminBooksClient({
  initialBooks,
  mainBookId,
}: AdminBooksClientProps) {
  const { data: books = initialBooks } = useAdminBooksQuery(
    {},
    { initialData: initialBooks },
  );
  const updateBook = useUpdateBookMutation();
  const deleteBook = useDeleteBookMutation();

  const [query, setQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<BookRecord | null>(null);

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
        (b.isbn10 ?? "").toLowerCase().includes(q) ||
        (b.isbn13 ?? "").toLowerCase().includes(q) ||
        b.status.toLowerCase().includes(q),
    );
  }, [books, query]);

  return (
    <div className="space-y-10">
      <section className="flex flex-col justify-between gap-6 rounded-3xl border border-rule/80 bg-paper-subtle/40 p-6 sm:p-8 md:flex-row md:items-end">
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
          onClick={() => {
            setEditingBook(null);
            setDrawerOpen(true);
          }}
          className="h-10 cursor-pointer rounded-full bg-ink px-5 font-mono text-[10px] uppercase tracking-[0.16em] text-paper shadow-sm transition-all hover:bg-accent"
        >
          <BookPlus className="mr-1.5 h-3.5 w-3.5" />
          <span>Add Book</span>
        </Button>
      </section>

      {mainBook && (
        <BookSpotlightCard
          book={mainBook}
          onEdit={(book) => {
            setEditingBook(book);
            setDrawerOpen(true);
          }}
        />
      )}

      <section className="flex flex-col justify-between gap-4 border-b border-rule/80 pb-4 sm:flex-row sm:items-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
          Catalog ({filteredBooks.length}{" "}
          {filteredBooks.length === 1 ? "volume" : "volumes"})
        </p>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title, publisher, ISBN..."
            className="h-10 w-full rounded-full border border-rule bg-paper pl-9 pr-4 text-xs text-ink placeholder:text-ink-muted/70 focus:border-ink focus:outline-none"
          />
        </div>
      </section>

      <BookCatalogGrid
        books={filteredBooks}
        mainBookId={mainBook?.id ?? null}
        isMutating={updateBook.isPending || deleteBook.isPending}
        onEdit={(book) => {
          setEditingBook(book);
          setDrawerOpen(true);
        }}
        onPublish={(book) =>
          updateBook.mutate({ id: book.id, status: "PUBLISHED" })
        }
        onDelete={(id) => deleteBook.mutate(id)}
        onCreate={() => {
          setEditingBook(null);
          setDrawerOpen(true);
        }}
        onArchive={function (book: BookRecord): void {
          throw new Error("Function not implemented.");
        }}
      />

      <BookDrawerForm
        open={drawerOpen}
        editingBook={editingBook}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
