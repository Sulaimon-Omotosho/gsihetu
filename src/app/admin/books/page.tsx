import type { Metadata } from "next";
import { connection } from "next/server";
import { prisma, requireAdmin } from "@/lib/auth";
import AdminBooksClient from "@/components/admin/AdminBooksClient";

export const metadata: Metadata = {
  title: "Books & Catalog",
};

export default async function AdminBooksPage() {
  await connection();
  await requireAdmin();

  const books = await prisma.book.findMany({
    orderBy: [
      { publishedDate: "desc" },
      { updatedAt: "desc" },
      { title: "asc" },
    ],
    select: {
      id: true,
      title: true,
      subtitle: true,
      slug: true,
      synopsis: true,
      publisher: true,
      imprint: true,
      edition: true,
      isbn10: true,
      isbn13: true,
      pageCount: true,
      publishedDate: true,
      buyOrRefUrl: true,
      status: true,
      coverId: true,
      cover: {
        select: {
          url: true,
        },
      },
    },
  });

  const mainBookId =
    books.find((book) => book.status === "PUBLISHED")?.id ??
    books[0]?.id ??
    null;

  return (
    <AdminBooksClient
      mainBookId={mainBookId}
      books={books.map((book) => ({
        id: book.id,
        title: book.title,
        subtitle: book.subtitle,
        slug: book.slug,
        synopsis: book.synopsis,
        publisher: book.publisher,
        imprint: book.imprint,
        edition: book.edition,
        isbn10: book.isbn10,
        isbn13: book.isbn13,
        pageCount: book.pageCount,
        publishedDate: book.publishedDate
          ? book.publishedDate.toISOString()
          : null,
        buyOrRefUrl: book.buyOrRefUrl,
        status: String(book.status),
        coverId: book.coverId,
        coverUrl: book.cover?.url ?? null,
      }))}
    />
  );
}
